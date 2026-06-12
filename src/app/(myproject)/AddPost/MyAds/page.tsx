'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import { adsService } from '@/services/ads.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdListItem, AdStatus } from '@/types/ad'
import type { PaginationMeta } from '@/lib/apiTypes'

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80'
const PER_PAGE = 6

type TabKey = 'all' | AdStatus

const TABS: Array<{ key: TabKey; labelKey: string }> = [
  { key: 'all', labelKey: 'myAdsTabAll' },
  { key: 'active', labelKey: 'myAdsTabActive' },
  { key: 'sold', labelKey: 'myAdsTabSold' },
  { key: 'expired', labelKey: 'myAdsTabExpired' },
]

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
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })
  } catch {
    return value
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function MyAds() {
  const { t } = useTranslation()

  const [ads, setAds] = useState<AdListItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabKey>('all')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState<string>('')
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    void (async () => {
      try {
        const res = await adsService.myAds({
          page,
          per_page: PER_PAGE,
          status: activeTab === 'all' ? undefined : activeTab,
        })
        if (cancelled) return
        if (res.success) {
          setAds(res.data || [])
          setPagination(res.pagination || null)
        } else {
          setErrorMsg(res.message || t('errLoadAd'))
        }
      } catch (err) {
        if (cancelled) return
        setErrorMsg(extractApiError(err, t('errLoadAd')).message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [page, activeTab, t])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 2200)
    return () => window.clearTimeout(id)
  }, [toast])

  async function markSold(id: number) {
    if (busyId === id) return
    setBusyId(id)
    try {
      const res = await adsService.changeStatus(id, 'sold')
      if (res.success) {
        setAds((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'sold' as AdStatus } : a)))
        setToast(t('adMarkedSoldToast'))
      } else {
        setToast(res.message || t('errLoadAd'))
      }
    } catch (err) {
      setToast(extractApiError(err).message)
    } finally {
      setBusyId(null)
    }
  }

  async function deleteAd(id: number) {
    if (!window.confirm(t('confirmDeleteAd'))) return
    if (busyId === id) return
    setBusyId(id)
    try {
      await adsService.destroy(id)
      setAds((prev) => prev.filter((a) => a.id !== id))
      setToast(t('adDeletedToast'))
    } catch (err) {
      setToast(extractApiError(err).message)
    } finally {
      setBusyId(null)
    }
  }

  const totalPages = pagination?.total_pages ?? 1
  const pageList = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages],
  )

  function goTo(n: number) {
    if (n < 1 || n > totalPages) return
    setPage(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AccountShell>
      <div className="space-y-6">
        <section className="panel-pad" aria-labelledby="my-ads-h">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h1 id="my-ads-h" className="panel-header">{t('myAdsTitle')}</h1>
            <Link href="/AddPost/PostAd/AdInfo" className="btn-primary px-5 py-3 text-[16px]">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M12 8v8M8 12h8" />
              </svg>
              <span>{t('postAd')}</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t('myAdsTitle')}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => { setActiveTab(tab.key); setPage(1) }}
                  className={isActive ? 'tab-pill tab-pill-active' : 'tab-pill'}
                  role="tab"
                  aria-selected={isActive}
                >
                  <span>{t(tab.labelKey)}</span>
                </button>
              )
            })}
          </div>
        </section>

        {loading && (
          <section className="panel-pad text-center text-muted py-12">{t('loading')}</section>
        )}

        {errorMsg && !loading && (
          <section className="panel-pad">
            <p role="alert" className="err-text text-center py-6">{errorMsg}</p>
          </section>
        )}

        {!loading && !errorMsg && ads.length === 0 && (
          <section className="panel-pad text-center space-y-4">
            <div className="grid place-items-center w-20 h-20 mx-auto rounded-full bg-brand-soft text-brand">
              <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </div>
            <p className="text-[16px] text-muted">{t('emptyMyAds')}</p>
            <Link href="/AddPost/PostAd/AdInfo" className="btn-primary px-6 py-3 text-[16px] inline-flex">
              {t('emptyMyAdsCta')}
            </Link>
          </section>
        )}

        {!loading && ads.length > 0 && (
          <section className="panel-pad" aria-labelledby="ads-grid-h">
            <h2 id="ads-grid-h" className="sr-only">{t('myAdsTitle')}</h2>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6" role="list">
              {ads.map((ad) => {
                const status = (ad.status ?? 'active') as AdStatus
                const img = ad.image_url || FALLBACK_IMG
                return (
                  <li key={ad.id}>
                    <article className="product-card overflow-hidden">
                      <div className="relative h-[180px]">
                        <span className={`status-badge status-${status}`}>
                          {t(`status${capitalize(status)}`)}
                        </span>
                        <Image
                          src={img}
                          alt={ad.title}
                          width={900}
                          height={600}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-4 space-y-2">
                        <p className="text-[12px] text-muted">{ad.category?.name}</p>
                        <p className="text-[14px] font-medium line-clamp-1">{ad.title}</p>
                        <p className="text-[16px] font-semibold">{formatPrice(ad.price, ad.currency)}</p>

                        <div className="border-t border-line pt-3 flex items-center justify-between text-[12px] text-muted">
                          <span className="flex items-center gap-1">
                            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            <span>{formatDate(ad.created_at)}</span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3">
                          <Link href={`/Details/${ad.id}`} className="card-act-btn" title={t('viewAd')} aria-label={t('viewAd')}>
                            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>
                          <Link href={`/AddPost/EditAd/${ad.id}`} className="card-act-btn" title={t('editAd')} aria-label={t('editAd')}>
                            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </Link>
                          <button
                            type="button"
                            onClick={() => markSold(ad.id)}
                            disabled={status === 'sold' || busyId === ad.id}
                            className={`card-act-btn ${status === 'sold' ? 'opacity-40 cursor-not-allowed' : ''}`}
                            title={t('markSold')}
                            aria-label={t('markSold')}
                          >
                            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAd(ad.id)}
                            disabled={busyId === ad.id}
                            className="card-act-btn card-act-btn-danger"
                            title={t('deleteAd')}
                            aria-label={t('deleteAd')}
                          >
                            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {totalPages > 1 && (
          <nav className="page-nav" aria-label={t('page')}>
            <button
              type="button"
              onClick={() => goTo(page - 1)}
              disabled={page === 1}
              className="page-btn-arrow"
              aria-label={t('prevPage')}
            >
              <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            {pageList.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => goTo(n)}
                className={n === page ? 'page-btn page-btn-active' : 'page-btn'}
                aria-current={n === page ? 'page' : undefined}
                aria-label={`${t('page')} ${n}`}
              >
                <span>{n}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => goTo(page + 1)}
              disabled={page === totalPages}
              className="page-btn-arrow"
              aria-label={t('nextPage')}
            >
              <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </nav>
        )}

        {toast && (
          <div className="toast" role="status" aria-live="polite">{toast}</div>
        )}
      </div>
    </AccountShell>
  )
}
