'use client'

import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { homeFeedService } from '@/services/homeFeed.service'
import type { HomeFeed } from '@/types/homeFeed'
import type { AdListItem } from '@/types/ad'

function fmtPrice(price: number | null | undefined, currency?: string | null) {
  if (price === null || price === undefined) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'EGP',
      maximumFractionDigits: 0,
    }).format(price)
  } catch {
    return `${price} ${currency ?? ''}`
  }
}

function AdCard({ ad }: { ad: AdListItem }) {
  return (
    <Link
      href={`/Details/${ad.id}`}
      className="rounded-xl ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden hover:shadow-md transition block"
    >
      <div className="aspect-[4/3] bg-gray-100 dark:bg-gray-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ad.image_url || ''} alt={ad.title} className="w-full h-full object-cover" />
      </div>
      <div className="p-3">
        <p className="font-medium line-clamp-2 text-sm">{ad.title}</p>
        <p className="text-sm text-muted mt-1">{fmtPrice(ad.price, ad.currency)}</p>
      </div>
    </Link>
  )
}

function Row({ title, items }: { title: string; items?: AdListItem[] | null }) {
  if (!items || items.length === 0) return null
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.slice(0, 8).map((ad) => (
          <AdCard key={ad.id} ad={ad} />
        ))}
      </div>
    </section>
  )
}

export default function PersonalizedFeed() {
  const { t } = useTranslation()
  const { isLoggedIn } = useContext(UserContext)
  const [feed, setFeed] = useState<HomeFeed | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) {
      setFeed(null)
      setLoaded(true)
      return
    }
    let canceled = false
    ;(async () => {
      try {
        const res = await homeFeedService.get()
        if (!canceled) setFeed(res.data)
      } catch {
        // swallow
      } finally {
        if (!canceled) setLoaded(true)
      }
    })()
    return () => {
      canceled = true
    }
  }, [isLoggedIn])

  if (!loaded || !feed || feed.is_guest) return null

  return (
    <div className="container-x">
      <Row title={t('home_recentlyViewed')} items={feed.recently_viewed} />
      <Row title={t('home_recommended')} items={feed.recommended} />
      {feed.saved_searches_new?.map((bucket) => (
        <Row
          key={bucket.saved_search_id}
          title={`${t('home_savedSearchNew')} · ${bucket.name}`}
          items={bucket.sample}
        />
      ))}
    </div>
  )
}
