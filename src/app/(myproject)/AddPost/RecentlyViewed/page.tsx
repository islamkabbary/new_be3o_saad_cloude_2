'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import AccountShell from '@/app/_components/AccountShell'
import { recentlyViewedService } from '@/services/recentlyViewed.service'
import { extractApiError } from '@/lib/handleApiError'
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

export default function RecentlyViewedPage() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [items, setItems] = useState<AdListItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await recentlyViewedService.list({ limit: 20 })
      setItems(res.data.items ?? [])
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  const handleClear = async () => {
    if (!window.confirm(t('rv_clearConfirm'))) return
    try {
      await recentlyViewedService.clear()
      setItems([])
      toast.success(t('rv_cleared'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }

  return (
    <AccountShell>
      <section className="account-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold">{t('rv_title')}</h1>
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="text-sm text-rose-600 hover:underline"
            >
              {t('rv_clearAll')}
            </button>
          )}
        </div>

        {loading && <p className="text-muted">...</p>}
        {!loading && items.length === 0 && (
          <p className="text-muted py-12 text-center">{t('rv_empty')}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((ad) => (
            <Link
              key={ad.id}
              href={`/Details/${ad.id}`}
              className="rounded-xl ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden hover:shadow-md transition"
            >
              <div className="aspect-[4/3] bg-gray-100 dark:bg-gray-800 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ad.image_url || ''} alt={ad.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <p className="font-medium line-clamp-2">{ad.title}</p>
                <p className="text-sm text-muted mt-1">{fmtPrice(ad.price, ad.currency)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </AccountShell>
  )
}
