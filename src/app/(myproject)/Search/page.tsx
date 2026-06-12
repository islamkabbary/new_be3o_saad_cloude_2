'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { useUser } from '@/app/Context/UserContext'
import { adsService } from '@/services/ads.service'
import { searchService } from '@/services/search.service'
import { favoritesService } from '@/services/favorites.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdListItem } from '@/types/ad'
import type { PaginationMeta } from '@/lib/apiTypes'

const PER_PAGE = 12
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

export default function Search() {
  const { t } = useTranslation()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isLoggedIn } = useUser()

  const initialQ = searchParams.get('q') ?? searchParams.get('search') ?? ''
  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1)

  const [query, setQuery] = useState(initialQ)
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ)
  const [page, setPage] = useState(initialPage)

  const [ads, setAds] = useState<AdListItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [favBusyId, setFavBusyId] = useState<number | null>(null)

  const [trending, setTrending] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await searchService.trending()
        if (cancelled) return
        setTrending((res.data?.trending || []).map((t) => t.query))
      } catch {
        // Trending is optional; ignore failures.
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query), 300)
    return () => window.clearTimeout(id)
  }, [query])

  useEffect(() => {
    const trimmed = debouncedQuery.trim()
    if (!trimmed) {
      setAds([])
      setPagination(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    void (async () => {
      try {
        const res = await adsService.list({ search: trimmed, page, per_page: PER_PAGE, sort_by: 'relevance' })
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
  }, [debouncedQuery, page, t])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    router.replace(params.toString() ? `${pathname}?${params.toString()}` : pathname)
  }

  function pickTrending(q: string) {
    setQuery(q)
    setPage(1)
    const params = new URLSearchParams()
    params.set('q', q)
    router.replace(`${pathname}?${params.toString()}`)
  }

  function goTo(n: number) {
    const total = pagination?.total_pages ?? 1
    if (n < 1 || n > total) return
    setPage(n)
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (n > 1) params.set('page', String(n))
    router.replace(`${pathname}?${params.toString()}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function toggleFavorite(ad: AdListItem) {
    if (!isLoggedIn) {
      router.push('/Login')
      return
    }
    if (favBusyId === ad.id) return
    setFavBusyId(ad.id)
    const wasFav = !!ad.is_favorited
    setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, is_favorited: !wasFav } : a)))
    try {
      if (wasFav) await favoritesService.remove(ad.id)
      else await favoritesService.add(ad.id)
    } catch {
      setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, is_favorited: wasFav } : a)))
    } finally {
      setFavBusyId(null)
    }
  }

  const total = pagination?.total_items ?? ads.length
  const totalPages = pagination?.total_pages ?? 1
  const rangeFrom = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const rangeTo = Math.min(page * PER_PAGE, total)
  const pageList = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages],
  )

  return (
    <main id="main" className="container-x py-10 space-y-8">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <header className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="h-section">{t('searchAds')}</h1>
        <form onSubmit={submit} role="search">
          <label htmlFor="search-input" className="sr-only">{t('searchAds')}</label>
          <div className="field-input">
            <input
              id="search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchHere')}
              className="flex-1 outline-none bg-transparent text-[14px]"
              autoFocus
            />
            <button type="submit" className="text-muted hover:text-brand cursor-pointer" aria-label={t('searchAds')}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </div>
        </form>

        {!query.trim() && trending.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            {trending.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => pickTrending(q)}
                className="px-3 py-1.5 text-[13px] rounded-full bg-brand-soft text-brand hover:bg-brand hover:text-white transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </header>

      {debouncedQuery.trim() && (
        <div role="status" aria-live="polite" className="text-[14px] text-muted">
          {loading ? t('loading') : t('showingResults', { from: rangeFrom, to: rangeTo, total })}
        </div>
      )}

      {errorMsg && <p role="alert" className="err-text">{errorMsg}</p>}

      {!loading && debouncedQuery.trim() && ads.length === 0 && !errorMsg && (
        <div className="card p-10 text-center space-y-4">
          <div className="grid place-items-center w-20 h-20 mx-auto rounded-full bg-brand-soft text-brand">
            <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <p className="text-[16px] text-muted">{t('noResults')}</p>
          <div className="pt-2">
            <Link href="/" className="btn-primary btn-md">{t('home')}</Link>
          </div>
        </div>
      )}

      {ads.length > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {ads.map((p) => {
            const img = p.image_url || FALLBACK_IMG
            const loc = [p.city, p.country].filter(Boolean).join(', ')
            const sellerName = p.seller?.name || ''
            const initials = sellerName.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'AZ'

            return (
              <li key={p.id}>
                <article className="product-card group relative">
                  <Link href={`/Details/${p.id}`} className="absolute inset-0 z-0" aria-label={p.title} />
                  <div className="relative h-[180px]">
                    <Image src={img} alt={p.title} width={900} height={600} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(p) }}
                      disabled={favBusyId === p.id}
                      className="absolute top-3 end-3 z-10 grid place-items-center w-8 h-8 rounded-full bg-white/90 shadow cursor-pointer"
                      aria-pressed={!!p.is_favorited}
                      aria-label={t('wishlist')}
                    >
                      <svg
                        aria-hidden="true"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={p.is_favorited ? '#09537C' : 'none'}
                        stroke="#09537C"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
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

      {totalPages > 1 && (
        <nav className="page-nav" aria-label={t('page')}>
          <button type="button" onClick={() => goTo(page - 1)} disabled={page === 1} className="page-btn-arrow" aria-label={t('prevPage')}>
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
          <button type="button" onClick={() => goTo(page + 1)} disabled={page === totalPages} className="page-btn-arrow" aria-label={t('nextPage')}>
            <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </nav>
      )}
    </main>
  )
}
