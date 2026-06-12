'use client'

import { useContext, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { reviewService } from '@/services/review.service'
import { extractApiError } from '@/lib/handleApiError'
import type { Review, ReviewStats, CreateReviewInput, TransactionType } from '@/types/review'

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'

interface Props {
  sellerId: number
  adId?: number
  inline?: boolean
}

export default function ReviewsSection({ sellerId, adId, inline = true }: Props) {
  const { t } = useTranslation()
  const { user, isLoggedIn } = useContext(UserContext)
  const { toast } = useToast()

  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [items, setItems] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await reviewService.forUser(sellerId, { per_page: inline ? 3 : 10 })
        if (!canceled) {
          setStats(res.data.stats)
          setItems(res.data.items)
        }
      } catch {
        // swallow
      } finally {
        if (!canceled) setLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [sellerId, inline])

  const alreadyReviewed = useMemo(() => {
    if (!user) return false
    return items.some((r) => r.reviewer?.id === user.id && (!adId || r.ad_id === adId))
  }, [items, user, adId])

  const onCreated = (review: Review) => {
    setItems((prev) => [review, ...prev])
    setShowForm(false)
    if (stats) {
      const newCount = stats.count + 1
      const newAvg = (stats.average * stats.count + review.rating) / newCount
      const newDist = { ...stats.distribution }
      const k = String(review.rating) as keyof ReviewStats['distribution']
      newDist[k] = (newDist[k] ?? 0) + 1
      setStats({ count: newCount, average: newAvg, distribution: newDist })
    }
    toast.success(t('rev_submitted'))
  }

  const handleVote = async (id: number, helpful: boolean) => {
    try {
      const res = await reviewService.vote(id, helpful)
      setItems((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                helpful_count: res.data.helpful_count,
                not_helpful_count: res.data.not_helpful_count,
                my_vote: helpful ? 'helpful' : 'not_helpful',
              }
            : r,
        ),
      )
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }

  return (
    <section className="account-card p-6 mt-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{t('rev_ratingsAndReviews')}</h2>
        {isLoggedIn && user?.id !== sellerId && !alreadyReviewed && (
          <button type="button" onClick={() => setShowForm((v) => !v)} className="btn-primary btn-sm">
            {t('rev_write')}
          </button>
        )}
        {alreadyReviewed && (
          <p className="text-xs text-muted">{t('rev_alreadyReviewed')}</p>
        )}
      </div>

      {stats && stats.count > 0 && (
        <div className="flex items-center gap-3 mb-4">
          <StarRating value={stats.average} />
          <span className="text-sm font-medium">
            {t('rev_avgRating').replace('{avg}', stats.average.toFixed(1))}
          </span>
          <span className="text-sm text-muted">
            · {t('rev_countLbl').replace('{count}', String(stats.count))}
          </span>
        </div>
      )}

      {showForm && (
        <ReviewForm
          sellerId={sellerId}
          adId={adId}
          onCancel={() => setShowForm(false)}
          onSubmit={onCreated}
        />
      )}

      {loading && <p className="text-muted">...</p>}
      {!loading && items.length === 0 && (
        <p className="text-muted py-6 text-center">{t('rev_empty')}</p>
      )}

      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="p-4 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
            <div className="flex items-start gap-3">
              <Image
                src={r.is_anonymous ? FALLBACK_AVATAR : r.reviewer?.image || FALLBACK_AVATAR}
                alt=""
                width={36}
                height={36}
                className="rounded-full"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">
                    {r.is_anonymous ? t('rev_anonymousAuthor') : r.reviewer?.name}
                  </p>
                  <StarRating value={r.rating} compact />
                  <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                {r.title && <p className="text-sm font-medium mt-1">{r.title}</p>}
                {r.comment && <p className="text-sm text-muted mt-1">{r.comment}</p>}
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleVote(r.id, true)}
                    disabled={!isLoggedIn}
                    className={`inline-flex items-center gap-1 ${r.my_vote === 'helpful' ? 'text-emerald-600' : 'text-muted hover:text-emerald-600'}`}
                  >
                    <i className="fa-regular fa-thumbs-up" /> {r.helpful_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVote(r.id, false)}
                    disabled={!isLoggedIn}
                    className={`inline-flex items-center gap-1 ${r.my_vote === 'not_helpful' ? 'text-rose-600' : 'text-muted hover:text-rose-600'}`}
                  >
                    <i className="fa-regular fa-thumbs-down" /> {r.not_helpful_count}
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {inline && stats && stats.count > items.length && (
        <div className="mt-4 text-center">
          <Link href={`/Seller/${sellerId}/reviews`} className="text-sm text-blue-600 hover:underline">
            {t('rev_seeAll')}
          </Link>
        </div>
      )}
    </section>
  )
}

function StarRating({ value, compact = false }: { value: number; compact?: boolean }) {
  const stars = [1, 2, 3, 4, 5]
  return (
    <span className={`inline-flex ${compact ? 'gap-0.5' : 'gap-1'}`} aria-label={`${value} of 5`}>
      {stars.map((s) => (
        <i
          key={s}
          className={`fa-${s <= Math.round(value) ? 'solid' : 'regular'} fa-star text-amber-500 ${compact ? 'text-xs' : 'text-sm'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function ReviewForm({
  sellerId,
  adId,
  onCancel,
  onSubmit,
}: {
  sellerId: number
  adId?: number
  onCancel: () => void
  onSubmit: (r: Review) => void
}) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [txType, setTxType] = useState<TransactionType | ''>('')
  const [anonymous, setAnonymous] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const input: CreateReviewInput = {
        reviewee_id: sellerId,
        ad_id: adId,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim() || undefined,
        transaction_type: txType || undefined,
        is_anonymous: anonymous,
      }
      const res = await reviewService.create(input)
      onSubmit(res.data.review)
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 mb-4 rounded-xl ring-1 ring-blue-200 dark:ring-blue-800 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1">{t('rev_yourRating')}</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} stars`}
              className="text-xl"
            >
              <i className={`fa-${n <= rating ? 'solid' : 'regular'} fa-star text-amber-500`} />
            </button>
          ))}
        </div>
      </div>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t('rev_titleField')}
        className="input-search w-full"
        maxLength={255}
      />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={t('rev_commentField')}
        className="input-search w-full min-h-[100px]"
        maxLength={2000}
      />
      <div>
        <label className="block text-sm font-medium mb-1">{t('rev_transactionType')}</label>
        <select
          value={txType}
          onChange={(e) => setTxType(e.target.value as TransactionType | '')}
          className="input-search"
        >
          <option value="">—</option>
          <option value="purchase">{t('rev_transactionPurchase')}</option>
          <option value="sale">{t('rev_transactionSale')}</option>
          <option value="rent">{t('rev_transactionRent')}</option>
        </select>
      </div>
      <label className="inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={anonymous}
          onChange={(e) => setAnonymous(e.target.checked)}
        />
        {t('rev_anonymous')}
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn-primary btn-sm">
          {t('rev_submit')}
        </button>
        <button type="button" onClick={onCancel} className="btn-outline btn-sm">
          ×
        </button>
      </div>
    </form>
  )
}
