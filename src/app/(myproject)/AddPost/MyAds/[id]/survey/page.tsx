'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import AccountShell from '@/app/_components/AccountShell'
import { moderationService } from '@/services/moderation.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdStatusSurvey, SubmitSurveyInput } from '@/types/moderation'
import type { PublicSeller } from '@/types/user'

type NoSaleReason = NonNullable<SubmitSurveyInput['no_sale_reason']>

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'

export default function StatusSurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const adId = Number(id)
  const router = useRouter()
  const { t } = useTranslation()
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [existing, setExisting] = useState<AdStatusSurvey | null>(null)
  const [adTitle, setAdTitle] = useState<string>('')
  const [participants, setParticipants] = useState<PublicSeller[]>([])

  const [didSell, setDidSell] = useState<boolean | null>(null)
  const [soldVia, setSoldVia] = useState<'be3o' | 'external'>('be3o')
  const [buyerId, setBuyerId] = useState<number | null>(null)
  const [noSaleReason, setNoSaleReason] = useState<NoSaleReason>('no_interest')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await moderationService.getSurvey(adId)
        if (canceled) return
        setExisting(res.data.survey)
        setAdTitle(res.data.ad?.title ?? '')
        setParticipants(res.data.participants ?? [])
      } catch (err) {
        if (!canceled) toast.error(extractApiError(err).message)
      } finally {
        if (!canceled) setLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [adId, toast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (didSell === null) {
      toast.warning(t('mod_surveyDidSell'))
      return
    }
    setBusy(true)
    try {
      const payload: SubmitSurveyInput = didSell
        ? {
            did_sell: true,
            sold_via: soldVia,
            ...(soldVia === 'be3o' && buyerId ? { buyer_id: buyerId } : {}),
          }
        : { did_sell: false, no_sale_reason: noSaleReason, no_sale_note: note.trim() || undefined }
      const res = await moderationService.submitSurvey(adId, payload)
      toast.success(t('mod_surveySubmitted'))
      router.push(res.data.redirect || '/AddPost/MyAds')
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const reasons: NoSaleReason[] = ['price', 'location', 'quality', 'no_interest', 'other']
  const reasonLabel: Record<NoSaleReason, string> = {
    price: t('mod_surveyReasonPrice'),
    location: t('mod_surveyReasonLocation'),
    quality: t('mod_surveyReasonQuality'),
    no_interest: t('mod_surveyReasonNoInterest'),
    other: t('mod_surveyReasonOther'),
  }

  if (existing) {
    return (
      <AccountShell>
        <section className="account-card p-6">
          <h1 className="text-xl font-semibold mb-2">{t('mod_surveyTitle')}</h1>
          <p className="text-muted">{t('mod_surveySubmitted')}</p>
        </section>
      </AccountShell>
    )
  }

  return (
    <AccountShell>
      <section className="account-card p-6 max-w-xl">
        <h1 className="text-xl font-semibold mb-1">{t('mod_surveyTitle')}</h1>
        <p className="text-muted mb-1">{t('mod_surveyIntro')}</p>
        {adTitle && <p className="text-sm font-medium mb-6">{adTitle}</p>}

        {loading ? (
          <p>...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">{t('mod_surveyDidSell')}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDidSell(true)}
                  className={`btn-outline btn-sm ${didSell === true ? '!bg-emerald-600 !text-white !border-emerald-600' : ''}`}
                >
                  {t('mod_surveySoldYes')}
                </button>
                <button
                  type="button"
                  onClick={() => setDidSell(false)}
                  className={`btn-outline btn-sm ${didSell === false ? '!bg-rose-600 !text-white !border-rose-600' : ''}`}
                >
                  {t('mod_surveySoldNo')}
                </button>
              </div>
            </div>

            {didSell === true && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">{t('mod_surveySoldVia')}</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSoldVia('be3o')}
                      className={`btn-outline btn-sm ${soldVia === 'be3o' ? '!bg-blue-600 !text-white !border-blue-600' : ''}`}
                    >
                      {t('mod_surveySoldViaBe3o')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoldVia('external')}
                      className={`btn-outline btn-sm ${soldVia === 'external' ? '!bg-blue-600 !text-white !border-blue-600' : ''}`}
                    >
                      {t('mod_surveySoldViaExternal')}
                    </button>
                  </div>
                </div>
                {soldVia === 'be3o' && participants.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium mb-2">{t('mod_surveyBuyer')}</label>
                    <ul className="space-y-2">
                      {participants.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => setBuyerId(p.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg w-full text-start ring-1 transition ${
                              buyerId === p.id
                                ? 'ring-blue-600 bg-blue-50 dark:bg-blue-950/30'
                                : 'ring-gray-200 dark:ring-gray-700'
                            }`}
                          >
                            <Image
                              src={p.image || FALLBACK_AVATAR}
                              alt=""
                              width={32}
                              height={32}
                              className="rounded-full"
                            />
                            <span className="text-sm">{p.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {didSell === false && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">{t('mod_surveyNoSaleReason')}</label>
                  <select
                    value={noSaleReason}
                    onChange={(e) => setNoSaleReason(e.target.value as NoSaleReason)}
                    className="input-search w-full"
                  >
                    {reasons.map((r) => (
                      <option key={r} value={r}>{reasonLabel[r]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t('mod_surveyNote')}</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="input-search w-full min-h-[100px]"
                    maxLength={1000}
                  />
                </div>
              </>
            )}

            <button type="submit" disabled={busy || didSell === null} className="btn-primary btn-sm">
              {t('mod_surveySubmit')}
            </button>
          </form>
        )}
      </section>
    </AccountShell>
  )
}
