'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { useUser } from '@/app/Context/UserContext'
import { adsService } from '@/services/ads.service'
import { favoritesService } from '@/services/favorites.service'
import type { AdListItem } from '@/types/ad'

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

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80'

export default function LatestProduct() {
  const { t } = useTranslation()
  const router = useRouter()
  const { isLoggedIn } = useUser()

  const [products, setProducts] = useState<AdListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [favBusyId, setFavBusyId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void (async () => {
      try {
        const res = await adsService.list({ per_page: 8, sort_by: 'newest' })
        if (cancelled) return
        if (res.success) setProducts(res.data || [])
      } catch {
        // Soft-fail: home page renders empty grid below if API is down.
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function toggleFav(ad: AdListItem) {
    if (!isLoggedIn) {
      router.push('/Login')
      return
    }
    if (favBusyId === ad.id) return
    setFavBusyId(ad.id)
    const wasFav = !!ad.is_favorited
    setProducts((prev) => prev.map((a) => (a.id === ad.id ? { ...a, is_favorited: !wasFav } : a)))
    try {
      if (wasFav) await favoritesService.remove(ad.id)
      else await favoritesService.add(ad.id)
    } catch {
      setProducts((prev) => prev.map((a) => (a.id === ad.id ? { ...a, is_favorited: wasFav } : a)))
    } finally {
      setFavBusyId(null)
    }
  }

  return (
    <section className="container-x py-14">
      <h2 className="h-section text-center mb-10">{t('latest')}</h2>

      {loading && (
        <p className="text-center text-muted py-12">{t('loading')}</p>
      )}

      {!loading && products.length === 0 && (
        <p className="text-center text-muted py-12">{t('noResults')}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((p) => {
          const img = p.image_url || FALLBACK_IMG
          const loc = [p.city, p.country].filter(Boolean).join(', ')
          const sellerName = p.seller?.name || ''
          const initials = sellerName
            .split(' ')
            .map((n) => n[0])
            .filter(Boolean)
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'AZ'

          return (
            <article key={p.id} className="product-card group relative">
              <Link href={`/Details/${p.id}`} className="absolute inset-0 z-0" aria-label={p.title} />
              <div className="relative h-[200px]">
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
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(p) }}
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
                    {initials}
                  </span>
                  <span className="text-[12px]">{sellerName}</span>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <p className="text-[12px] text-muted">{p.category?.name}</p>
                <p className="text-[14px] font-medium line-clamp-1">{p.title}</p>
                <p className="text-[16px] font-semibold">{formatPrice(p.price, p.currency)}</p>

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
          )
        })}
      </div>

      <div className="mt-12 flex justify-center">
        <Link href="/Electronics" className="btn-primary btn-lg">{t('viewMore')}</Link>
      </div>
    </section>
  )
}
