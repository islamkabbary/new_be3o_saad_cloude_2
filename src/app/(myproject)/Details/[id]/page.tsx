'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { useUser } from '@/app/Context/UserContext'
import { adsService } from '@/services/ads.service'
import { favoritesService } from '@/services/favorites.service'
import { extractApiError } from '@/lib/handleApiError'
import type { Ad } from '@/types/ad'

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80'

const SAFETY_KEYS = ['safety1', 'safety2', 'safety3', 'safety4'] as const

function formatPrice(price: number | null | undefined, currency?: string) {
  if (price === null || price === undefined) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'EGP',
      maximumFractionDigits: 0,
    }).format(price)
  } catch {
    return `${price} ${currency || ''}`.trim()
  }
}

function formatDate(value: string | undefined) {
  if (!value) return ''
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    })
  } catch {
    return value
  }
}

export default function ItemDetails() {
  const { t } = useTranslation()
  const { isLoggedIn } = useUser()
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [active, setActive] = useState(0)
  const [fav, setFav] = useState(false)
  const [favBusy, setFavBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [contactRevealed, setContactRevealed] = useState(false)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
  }, [])

  useEffect(() => {
    if (!toast) return
    const tid = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(tid)
  }, [toast])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    void (async () => {
      try {
        const res = await adsService.show(id)
        if (cancelled) return
        if (res.success && res.data) {
          setAd(res.data)
          setFav(!!res.data.is_favorited)
        } else {
          setErrorMsg(res.message || t('adNotFound'))
        }
      } catch (err) {
        if (cancelled) return
        const apiErr = extractApiError(err, t('errLoadAd'))
        setErrorMsg(apiErr.status === 404 ? t('adNotFound') : apiErr.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id, t])

  const images = useMemo(() => {
    if (!ad?.images?.length) return [{ id: 0, url: FALLBACK_IMG, is_primary: true, sort_order: 0 }]
    return [...ad.images].sort((a, b) => {
      if (a.is_primary && !b.is_primary) return -1
      if (!a.is_primary && b.is_primary) return 1
      return a.sort_order - b.sort_order
    })
  }, [ad])

  function prev() {
    setActive((i) => (i === 0 ? images.length - 1 : i - 1))
  }
  function next() {
    setActive((i) => (i === images.length - 1 ? 0 : i + 1))
  }

  async function sharePage() {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const title = ad?.title || ''
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch {
        // user dismissed share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      showToast(t('shareCopied'))
    } catch {
      // ignore
    }
  }

  async function toggleFavorite() {
    if (!ad || favBusy) return
    if (!isLoggedIn) {
      window.location.href = '/Login'
      return
    }
    const wasFav = fav
    setFav(!wasFav)
    setFavBusy(true)
    try {
      if (wasFav) {
        await favoritesService.remove(ad.id)
      } else {
        await favoritesService.add(ad.id)
      }
    } catch (err) {
      setFav(wasFav)
      showToast(extractApiError(err).message)
    } finally {
      setFavBusy(false)
    }
  }

  async function revealContact() {
    if (!ad) return
    if (!isLoggedIn) {
      window.location.href = '/Login'
      return
    }
    if (contactRevealed) return
    try {
      await adsService.revealContact(ad.id)
    } catch {
      // analytics-only; surfacing the phone link below is what matters
    }
    setContactRevealed(true)
  }

  if (loading) {
    return (
      <main id="main" className="container-x py-10 space-y-8">
        <a href="#main" className="skip-link">{t('skipToMain')}</a>
        <div className="detail-card text-center py-20 text-muted">{t('loading')}</div>
      </main>
    )
  }

  if (errorMsg || !ad) {
    return (
      <main id="main" className="container-x py-10 space-y-8">
        <a href="#main" className="skip-link">{t('skipToMain')}</a>
        <div className="detail-card text-center py-20">
          <p role="alert" className="text-[15px] text-red-600 mb-4">{errorMsg || t('adNotFound')}</p>
          <Link href="/" className="btn-outline-block max-w-xs mx-auto">{t('home')}</Link>
        </div>
      </main>
    )
  }

  const location = [ad.city, ad.country].filter(Boolean).join(', ')
  const sellerName = ad.seller?.name || ''
  const sellerInitials = sellerName
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <main id="main" className="container-x py-10 space-y-8">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <section
        className="detail-card grid lg:grid-cols-[minmax(0,533px)_minmax(0,1fr)] gap-8 lg:gap-12"
        aria-labelledby="item-title"
      >
        <div>
          <div className="gallery" role="region" aria-label={t('imageOf', { n: active + 1, total: images.length })}>
            <div className="relative">
              <Image
                src={images[active].url}
                alt={`${ad.title} — ${active + 1}`}
                width={1200}
                height={900}
                priority={active === 0}
                className="w-full aspect-[4/3] object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    className="swiper-button-prev flip-rtl"
                    aria-label={t('prevImage')}
                    style={{ position: 'absolute', insetInlineStart: 12, top: '50%', transform: 'translateY(-50%)' }}
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="swiper-button-next flip-rtl"
                    aria-label={t('nextImage')}
                    style={{ position: 'absolute', insetInlineEnd: 12, top: '50%', transform: 'translateY(-50%)' }}
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>

          {images.length > 1 && (
            <div className="thumbs mt-4">
              <ul className="grid grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <li key={img.id ?? img.url}>
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      className={`block w-full rounded-[5px] overflow-hidden ring-2 transition ${
                        active === i ? 'ring-brand opacity-100' : 'ring-transparent opacity-70 hover:opacity-100'
                      }`}
                      aria-label={t('imageOf', { n: i + 1, total: images.length })}
                      aria-current={active === i ? 'true' : undefined}
                    >
                      <Image
                        src={img.url}
                        alt={`${ad.title} thumbnail ${i + 1}`}
                        width={300}
                        height={225}
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 id="item-title" className="text-[20px] sm:text-[24px] font-semibold leading-tight">
                {ad.title}
              </h1>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={sharePage} className="act-icon" aria-label={t('share')}>
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <path d="M8.6 13.5 15.4 17.5M15.4 6.5 8.6 10.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={toggleFavorite}
                  disabled={favBusy}
                  className={`act-icon ${fav ? 'act-icon-on' : ''}`}
                  aria-pressed={fav}
                  aria-label={fav ? t('inWishlist') : t('addToWishlist')}
                >
                  <svg
                    aria-hidden="true"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill={fav ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>
            </div>

            {location && (
              <p className="mt-2 flex items-center gap-1 text-[13px] sm:text-[14px] text-muted">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-7.5 8-13a8 8 0 1 0-16 0c0 5.5 8 13 8 13z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                <span>{location}</span>
              </p>
            )}
          </div>

          <p className="text-[18px] sm:text-[20px] font-medium">
            {formatPrice(ad.price, ad.currency)}
          </p>

          <hr className="border-line" />

          <div>
            <h2 className="text-[16px] sm:text-[18px] font-semibold mb-4">{t('information')}</h2>
            <ul className="info-list">
              {ad.condition && (
                <li>
                  <span className="label">{t('condition')} :</span>
                  <span className="capitalize">{ad.condition}</span>
                </li>
              )}
              {ad.category?.name && (
                <li>
                  <span className="label">{t('categories')} :</span>
                  <span>{ad.category.name}</span>
                </li>
              )}
              {ad.attributes?.map((attr) => (
                <li key={attr.id}>
                  <span className="label">{attr.label || attr.key} :</span>
                  <span>{String(attr.value ?? '—')}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-stretch gap-4 pt-2">
            <button
              type="button"
              onClick={revealContact}
              className="cta-call cursor-pointer"
              aria-label={t('callNow')}
            >
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .6 2.9a2 2 0 0 1-.5 2.1L7.9 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.6a2 2 0 0 1 1.8 2z" />
              </svg>
              <span>
                {contactRevealed && ad.seller?.id ? t('contactRevealed') : t('callNow')}
              </span>
            </button>
            <Link href={`/AddPost/Messages?ad=${ad.id}`} className="chat-btn" aria-label={t('chat')}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6 items-start">
        <article className="detail-card description-body">
          <h2 className="text-[16px] sm:text-[18px] font-semibold">{t('description')}</h2>
          <p className="whitespace-pre-line">{ad.description}</p>
        </article>

        <div className="space-y-6">
          {ad.seller && (
            <article className="detail-card space-y-4">
              <h2 className="text-[16px] sm:text-[18px] font-semibold">{t('author')}</h2>
              <div className="author-row">
                {ad.seller.image ? (
                  <Image
                    src={ad.seller.image}
                    alt={ad.seller.name}
                    width={72}
                    height={72}
                    loading="lazy"
                    className="author-avatar"
                  />
                ) : (
                  <div className="author-avatar grid place-items-center bg-brand text-white text-[20px] font-semibold">
                    {sellerInitials || '?'}
                  </div>
                )}
                <div>
                  <p className="text-[15px] font-semibold flex items-center gap-2">
                    {ad.seller.name}
                    {ad.seller.is_verified && (
                      <span className="text-[11px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                        {t('verifiedSeller')}
                      </span>
                    )}
                  </p>
                  {ad.seller.reviews_count !== undefined && (
                    <p className="text-[13px] text-muted">
                      {ad.seller.rating_avg ? `★ ${ad.seller.rating_avg.toFixed(1)} · ` : ''}
                      {t('reviewsCount', { count: ad.seller.reviews_count })}
                    </p>
                  )}
                  <p className="text-[13px] text-muted">
                    {t('memberSince', { date: formatDate(ad.created_at) })}
                  </p>
                </div>
              </div>
            </article>
          )}

          <article className="detail-card space-y-4">
            <h2 className="text-[16px] sm:text-[18px] font-semibold">{t('safetyTitle')}</h2>
            <ul className="safety-list text-ink/90">
              {SAFETY_KEYS.map((k) => (
                <li key={k}>{t(k)}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </main>
  )
}
