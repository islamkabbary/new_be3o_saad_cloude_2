'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import { favoritesService } from '@/services/favorites.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdListItem } from '@/types/ad'
import type { PaginationMeta } from '@/lib/apiTypes'

const PER_PAGE = 8
const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80'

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

export default function FavAds() {
  const { t } = useTranslation()
  const [products, setProducts] = useState<AdListItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    void (async () => {
      try {
        const res = await favoritesService.list({ page, per_page: PER_PAGE })
        if (cancelled) return
        if (res.success) {
          setProducts(res.data || [])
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
  }, [page, t])

  async function unfav(id: number) {
    if (busyId === id) return
    setBusyId(id)
    const snapshot = products
    setProducts((prev) => prev.filter((p) => p.id !== id))
    try {
      await favoritesService.remove(id)
    } catch {
      setProducts(snapshot)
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
        <section className="panel-pad" aria-labelledby="fav-h">
          <h1 id="fav-h" className="panel-header mb-6">{t('favTitle')}</h1>

          {loading && (
            <p className="py-12 text-center text-muted">{t('loading')}</p>
          )}

          {errorMsg && !loading && (
            <p role="alert" className="err-text text-center py-6">{errorMsg}</p>
          )}

          {!loading && !errorMsg && products.length === 0 && (
            <p className="py-20 text-center text-muted">{t('emptyFav')}</p>
          )}

          {!loading && products.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6" role="list">
              {products.map((p) => {
                const img = p.image_url || FALLBACK_IMG
                const loc = [p.city, p.country].filter(Boolean).join(', ')
                const sellerName = p.seller?.name || ''
                const initials = sellerName.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'AZ'
                return (
                  <li key={p.id}>
                    <article className="product-card group relative">
                      <Link
                        href={`/Details/${p.id}`}
                        className="absolute inset-0 z-0"
                        aria-label={p.title}
                      />
                      <div className="relative h-[180px]">
                        <Image
                          src={img}
                          alt={p.title}
                          width={900}
                          height={600}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); unfav(p.id) }}
                          disabled={busyId === p.id}
                          className="absolute top-3 end-3 z-10 grid place-items-center w-8 h-8 rounded-full bg-white/95 shadow cursor-pointer"
                          aria-label={t('removeFromFav')}
                        >
                          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#09537C" stroke="#09537C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" aria-hidden="true" />
                        <div className="absolute bottom-3 start-4 flex items-center gap-2 text-white">
                          <span className="grid place-items-center w-6 h-6 rounded-full bg-brand text-[10px] font-semibold uppercase" aria-hidden="true">{initials}</span>
                          <span className="text-[12px]">{sellerName}</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        <p className="text-[12px] text-muted">{p.category?.name}</p>
                        <p className="text-[14px] font-medium line-clamp-1">{p.title}</p>
                        <p className="text-[16px] font-semibold">{formatPrice(p.price, p.currency)}</p>
                        <div className="border-t border-line pt-3 flex items-center justify-between text-[12px] text-muted">
                          <span>{loc || '—'}</span>
                          <span>{formatDate(p.created_at)}</span>
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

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
      </div>
    </AccountShell>
  )
}
