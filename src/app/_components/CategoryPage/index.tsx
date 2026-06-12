'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { useUser } from '@/app/Context/UserContext'
import { adsService } from '@/services/ads.service'
import { categoriesService } from '@/services/categories.service'
import { favoritesService } from '@/services/favorites.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdCondition, AdListItem, ListAdsFilters } from '@/types/ad'
import type { Category } from '@/types/category'
import type { PaginationMeta } from '@/lib/apiTypes'

export type CategoryKey =
  | 'electronics'
  | 'vehicles'
  | 'furniture'
  | 'watches'
  | 'jobs'
  | 'clothes'

interface Props {
  category: CategoryKey
}

const CATEGORY_HREFS: Record<CategoryKey, string> = {
  vehicles: '/Vehicle',
  electronics: '/Electronics',
  furniture: '/Furniture',
  watches: '/Watches',
  jobs: '/Jobs',
  clothes: '/Clothes',
}

const CATEGORY_NAME_HINTS: Record<CategoryKey, string[]> = {
  vehicles: ['vehicles', 'cars', 'مركبات', 'سيارات'],
  electronics: ['electronics', 'إلكترونيات', 'الكترونيات'],
  furniture: ['furniture', 'أثاث', 'اثاث'],
  watches: ['watches', 'ساعات'],
  jobs: ['jobs', 'وظائف'],
  clothes: ['clothes', 'clothing', 'fashion', 'ملابس'],
}

const SIDEBAR_GROUPS: Array<{ key: CategoryKey; iconKey: 'car' | 'tv' | 'sofa' | 'watch' | 'bag' }> = [
  { key: 'vehicles', iconKey: 'car' },
  { key: 'electronics', iconKey: 'tv' },
  { key: 'furniture', iconKey: 'sofa' },
  { key: 'watches', iconKey: 'watch' },
  { key: 'jobs', iconKey: 'bag' },
]

const ICON_PROPS = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const ICONS: Record<'car' | 'tv' | 'sofa' | 'watch' | 'bag', React.JSX.Element> = {
  car: <svg {...ICON_PROPS}><path d="M5 17h14M5 17 7 11h10l2 6M5 17v3M19 17v3M7 14h10" /><circle cx="7.5" cy="17" r="1.5" /><circle cx="16.5" cy="17" r="1.5" /></svg>,
  tv: <svg {...ICON_PROPS}><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>,
  sofa: <svg {...ICON_PROPS}><path d="M3 13a3 3 0 0 1 6 0v3h6v-3a3 3 0 0 1 6 0v6H3v-6z" /><path d="M5 16V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" /></svg>,
  watch: <svg {...ICON_PROPS}><circle cx="12" cy="12" r="6" /><path d="M9 6 8 2h8l-1 4M9 18l-1 4h8l-1-4M12 9v3l2 1" /></svg>,
  bag: <svg {...ICON_PROPS}><path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></svg>,
}

const PRICE_FLOOR = 0
const PRICE_CEIL = 100000
const PER_PAGE = 9

function findCategoryId(tree: Category[], hints: string[]): number | undefined {
  const lower = hints.map((h) => h.toLowerCase())
  function walk(nodes: Category[]): number | undefined {
    for (const node of nodes) {
      const name = (node.name || '').toLowerCase()
      if (lower.some((h) => name.includes(h))) return node.id
      if (node.children?.length) {
        const found = walk(node.children)
        if (found) return found
      }
    }
    return undefined
  }
  return walk(tree)
}

function formatDate(value: string | undefined) {
  if (!value) return ''
  try {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })
  } catch {
    return value
  }
}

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

export default function CategoryPage({ category }: Props) {
  const { t } = useTranslation()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isLoggedIn } = useUser()

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1)
  const initialSearch = searchParams.get('search') || ''
  const initialMin = Number(searchParams.get('min_price')) || PRICE_FLOOR
  const initialMax = Number(searchParams.get('max_price')) || PRICE_CEIL
  const initialCondition = (searchParams.get('condition') || '') as AdCondition | ''

  const [search, setSearch] = useState(initialSearch)
  const [locOpen, setLocOpen] = useState(false)
  const [catsExpanded, setCatsExpanded] = useState(true)
  const [priceMin, setPriceMin] = useState(initialMin)
  const [priceMax, setPriceMax] = useState(initialMax)
  const [condition, setCondition] = useState<AdCondition | ''>(initialCondition)
  const [page, setPage] = useState(initialPage)

  const [categoryId, setCategoryId] = useState<number | undefined>(undefined)
  const [categoryResolved, setCategoryResolved] = useState(false)

  const [ads, setAds] = useState<AdListItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [favBusyId, setFavBusyId] = useState<number | null>(null)

  const locationRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (locationRef.current && !locationRef.current.contains(e.target as Node)) {
        setLocOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [category])

  // Resolve category prop → backend category_id.
  useEffect(() => {
    let cancelled = false
    setCategoryResolved(false)
    void (async () => {
      try {
        const res = await categoriesService.getTree()
        if (cancelled) return
        const tree = res.data?.tree || []
        const id = findCategoryId(tree, CATEGORY_NAME_HINTS[category])
        setCategoryId(id)
      } catch {
        // If categories tree fails, fall back to unfiltered ads list.
        setCategoryId(undefined)
      } finally {
        if (!cancelled) setCategoryResolved(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [category])

  const filters = useMemo<ListAdsFilters>(() => {
    const f: ListAdsFilters = { page, per_page: PER_PAGE }
    if (categoryId) f.category_id = categoryId
    if (search.trim()) f.search = search.trim()
    if (priceMin > PRICE_FLOOR) f.min_price = priceMin
    if (priceMax < PRICE_CEIL) f.max_price = priceMax
    if (condition) f.condition = condition
    return f
  }, [page, categoryId, search, priceMin, priceMax, condition])

  // Fetch ads whenever filters change (skip until category resolution complete).
  useEffect(() => {
    if (!categoryResolved) return
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    void (async () => {
      try {
        const res = await adsService.list(filters)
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
  }, [filters, categoryResolved, t])

  // Sync filters → URL (replace, so back button doesn't get noisy).
  const syncUrl = useCallback(
    (overrides: Partial<{ search: string; min_price: number; max_price: number; condition: string; page: number }> = {}) => {
      const params = new URLSearchParams()
      const s = overrides.search ?? search
      const min = overrides.min_price ?? priceMin
      const max = overrides.max_price ?? priceMax
      const cond = overrides.condition ?? condition
      const p = overrides.page ?? page
      if (s.trim()) params.set('search', s.trim())
      if (min > PRICE_FLOOR) params.set('min_price', String(min))
      if (max < PRICE_CEIL) params.set('max_price', String(max))
      if (cond) params.set('condition', cond)
      if (p > 1) params.set('page', String(p))
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname)
    },
    [router, pathname, search, priceMin, priceMax, condition, page],
  )

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    syncUrl({ page: 1 })
  }

  function clearFilters() {
    setSearch('')
    setPriceMin(PRICE_FLOOR)
    setPriceMax(PRICE_CEIL)
    setCondition('')
    setPage(1)
    router.replace(pathname)
  }

  function goTo(n: number) {
    const total = pagination?.total_pages ?? 1
    if (n < 1 || n > total) return
    setPage(n)
    syncUrl({ page: n })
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

  const pricePctStart = ((priceMin - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100
  const pricePctEnd = ((priceMax - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100

  return (
    <main id="main" className="container-x py-10">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-8">
        <aside className="space-y-6" aria-label={t('searchAds')}>
          <section className="filter-card" aria-labelledby="flt-search-h">
            <h2 id="flt-search-h" className="filter-title">{t('searchAds')}</h2>
            <form onSubmit={submitSearch}>
              <label className="block">
                <span className="sr-only">{t('searchAds')}</span>
                <span className="field-input">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('searchHere')}
                    className="flex-1 outline-none bg-transparent text-[14px]"
                  />
                  <button type="submit" className="text-muted hover:text-brand cursor-pointer" aria-label={t('searchAds')}>
                    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </button>
                </span>
              </label>
            </form>
          </section>

          <section className="filter-card" aria-labelledby="flt-cats-h">
            <button
              type="button"
              onClick={() => setCatsExpanded((v) => !v)}
              className="w-full flex items-center justify-between cursor-pointer"
              aria-expanded={catsExpanded}
            >
              <h2 id="flt-cats-h" className="filter-title">{t('categories')}</h2>
              <svg
                aria-hidden="true"
                className={`transition ${catsExpanded ? 'rotate-180' : ''}`}
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {catsExpanded && (
              <ul className="w-full -my-2">
                {SIDEBAR_GROUPS.map((g) => {
                  const active = g.key === category
                  return (
                    <li key={g.key}>
                      <Link
                        href={CATEGORY_HREFS[g.key]}
                        className={active ? 'filter-row filter-row-active' : 'filter-row'}
                      >
                        <span aria-hidden="true">{ICONS[g.iconKey]}</span>
                        <span>{t(g.key)}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="filter-card" aria-labelledby="flt-cond-h">
            <h2 id="flt-cond-h" className="filter-title">{t('condition')}</h2>
            <select
              value={condition}
              onChange={(e) => {
                const val = e.target.value as AdCondition | ''
                setCondition(val)
                setPage(1)
                syncUrl({ condition: val, page: 1 })
              }}
              className="field-bordered w-full"
            >
              <option value="">—</option>
              <option value="new">new</option>
              <option value="used">used</option>
              <option value="refurbished">refurbished</option>
            </select>
          </section>

          <section className="filter-card" aria-labelledby="flt-loc-h">
            <h2 id="flt-loc-h" className="filter-title">{t('locationLabel')}</h2>
            <div className="relative" ref={locationRef}>
              <button
                type="button"
                onClick={() => setLocOpen((v) => !v)}
                className="field-bordered"
                aria-expanded={locOpen}
              >
                <span className="flex items-center gap-2">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <span>{t('locationValue')}</span>
                </span>
                <svg
                  aria-hidden="true"
                  className={`transition ${locOpen ? 'rotate-180' : ''}`}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          </section>

          <section className="filter-card" aria-labelledby="flt-price-h">
            <h2 id="flt-price-h" className="filter-title">{t('priceRange')}</h2>
            <div>
              <div className="flex items-center justify-between text-[14px] font-medium mb-2">
                <span>{priceMin.toLocaleString()}</span>
                <span>{priceMax.toLocaleString()}</span>
              </div>
              <div className="range-wrap">
                <div className="range-track" aria-hidden="true" />
                <div
                  className="range-fill"
                  aria-hidden="true"
                  style={{ left: `${pricePctStart}%`, right: `${100 - pricePctEnd}%` }}
                />
                <input
                  type="range"
                  min={PRICE_FLOOR}
                  max={PRICE_CEIL}
                  step={100}
                  value={priceMin}
                  onChange={(e) => setPriceMin(Math.min(Number(e.target.value), priceMax))}
                  onMouseUp={() => syncUrl({ min_price: priceMin, page: 1 })}
                  onTouchEnd={() => syncUrl({ min_price: priceMin, page: 1 })}
                  className="range-input"
                  aria-label={`${t('priceRange')} minimum`}
                  aria-valuemin={PRICE_FLOOR}
                  aria-valuemax={PRICE_CEIL}
                  aria-valuenow={priceMin}
                />
                <input
                  type="range"
                  min={PRICE_FLOOR}
                  max={PRICE_CEIL}
                  step={100}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Math.max(Number(e.target.value), priceMin))}
                  onMouseUp={() => syncUrl({ max_price: priceMax, page: 1 })}
                  onTouchEnd={() => syncUrl({ max_price: priceMax, page: 1 })}
                  className="range-input"
                  aria-label={`${t('priceRange')} maximum`}
                  aria-valuemin={PRICE_FLOOR}
                  aria-valuemax={PRICE_CEIL}
                  aria-valuenow={priceMax}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-[13px] text-muted hover:text-brand cursor-pointer"
            >
              {t('clearFilters')}
            </button>
          </section>
        </aside>

        <section className="space-y-6" aria-labelledby="results-h">
          <div className="results-bar" id="results-h" role="status" aria-live="polite">
            <span>
              {loading
                ? t('loading')
                : t('showingResults', { from: rangeFrom, to: rangeTo, total })}
            </span>
          </div>

          {errorMsg && (
            <p role="alert" className="err-text">{errorMsg}</p>
          )}

          {!loading && !errorMsg && ads.length === 0 && (
            <p className="text-center text-muted py-12">{t('noResults')}</p>
          )}

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ads.map((p) => {
              const img = p.image_url || ''
              const loc = [p.city, p.country].filter(Boolean).join(', ')
              const sellerName = p.seller?.name || ''
              const sellerInitials = sellerName
                .split(' ')
                .map((n) => n[0])
                .filter(Boolean)
                .slice(0, 2)
                .join('')
                .toUpperCase() || 'AZ'
              return (
                <li key={p.id}>
                  <article className="product-card group relative">
                    <Link
                      href={`/Details/${p.id}`}
                      className="absolute inset-0 z-0"
                      aria-label={p.title}
                    />
                    <div className="relative h-[180px]">
                      {img ? (
                        <Image
                          src={img}
                          alt={p.title}
                          width={900}
                          height={600}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-grey2/30" aria-hidden="true" />
                      )}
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
                        <span className="grid place-items-center w-6 h-6 rounded-full bg-brand text-[10px] font-semibold uppercase" aria-hidden="true">
                          {sellerInitials}
                        </span>
                        <span className="text-[12px]">{sellerName}</span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <p className="text-[12px] text-muted">{p.category?.name}</p>
                      <p className="text-[14px] font-medium line-clamp-1">{p.title}</p>
                      <p className="text-[16px] font-semibold">
                        {formatPrice(p.price, p.currency)}
                      </p>
                      <div className="border-t border-line pt-3 flex items-center justify-between text-[12px] text-muted">
                        <span className="flex items-center gap-1">
                          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-7.5 8-13a8 8 0 1 0-16 0c0 5.5 8 13 8 13z" />
                            <circle cx="12" cy="9" r="2.5" />
                          </svg>
                          <span>{loc || '—'}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                          <span>{formatDate(p.created_at)}</span>
                        </span>
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>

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
        </section>
      </div>
    </main>
  )
}
