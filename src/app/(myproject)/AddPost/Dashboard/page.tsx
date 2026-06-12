'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import AccountShell from '@/app/_components/AccountShell'
import { dashboardService } from '@/services/dashboard.service'
import { extractApiError } from '@/lib/handleApiError'
import type { SellerDashboard } from '@/types/dashboard'

function fmtNumber(n: number | undefined): string {
  if (n === undefined || n === null) return '—'
  return new Intl.NumberFormat().format(n)
}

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

export default function DashboardPage() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [data, setData] = useState<SellerDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await dashboardService.get()
        if (!canceled) setData(res.data.dashboard)
      } catch (err) {
        if (!canceled) toast.error(extractApiError(err).message)
      } finally {
        if (!canceled) setLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [toast])

  return (
    <AccountShell>
      <section className="account-card p-6">
        <h1 className="text-xl font-semibold mb-6">{t('dash_title')}</h1>

        {loading && !data && <p className="text-muted">...</p>}
        {!loading && !data && <p className="text-muted">{t('dash_empty')}</p>}

        {data && (
          <>
            {/* Totals grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
              <StatCard label={t('dash_activeAds')} value={fmtNumber(data.totals.active_ads)} icon="fa-solid fa-bullhorn" />
              <StatCard label={t('dash_soldAds')} value={fmtNumber(data.totals.sold_ads)} icon="fa-solid fa-handshake" />
              <StatCard label={t('dash_totalViews')} value={fmtNumber(data.totals.total_views)} icon="fa-solid fa-eye" />
              <StatCard label={t('dash_totalMessages')} value={fmtNumber(data.totals.total_messages)} icon="fa-solid fa-comments" />
              <StatCard label={t('dash_unreadMessages')} value={fmtNumber(data.totals.unread_messages)} icon="fa-solid fa-envelope-open" tone="warning" />
              <StatCard label={t('dash_rating')} value={data.totals.rating_avg?.toFixed(1) ?? '—'} icon="fa-solid fa-star" tone="success" />
            </div>

            {/* Needs attention */}
            <NeedsAttention data={data} />

            {/* Top performing ad */}
            {data.top_ad && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold mb-3">{t('dash_topAd')}</h2>
                <Link
                  href={`/Details/${data.top_ad.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden flex-shrink-0">
                    {/* using plain <img> instead of Next/Image to avoid remote loader config requirements */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={data.top_ad.image_url || ''} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{data.top_ad.title}</p>
                    <p className="text-sm text-muted">{fmtPrice(data.top_ad.price, data.top_ad.currency)}</p>
                  </div>
                </Link>
              </div>
            )}

            {/* Recent activity */}
            {data.recent_activity?.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold mb-3">{t('dash_recentActivity')}</h2>
                <ul className="space-y-2">
                  {data.recent_activity.slice(0, 8).map((a) => (
                    <li key={a.id}>
                      <Link
                        href={a.url ?? '#'}
                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                      >
                        <ActivityIcon type={a.type} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{a.title}</p>
                          {a.body && <p className="text-xs text-muted line-clamp-2">{a.body}</p>}
                        </div>
                        <span className="text-xs text-muted whitespace-nowrap">
                          {new Date(a.created_at).toLocaleDateString()}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
    </AccountShell>
  )
}

function StatCard({
  label,
  value,
  icon,
  tone = 'default',
}: {
  label: string
  value: string
  icon: string
  tone?: 'default' | 'warning' | 'success'
}) {
  const tones: Record<string, string> = {
    default: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  }
  return (
    <div className="p-3 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700 flex items-start gap-3">
      <span className={`w-9 h-9 rounded-lg grid place-items-center ${tones[tone]}`}>
        <i className={icon} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-muted">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  )
}

function NeedsAttention({ data }: { data: SellerDashboard }) {
  const { t } = useTranslation()
  const a = data.needs_attention
  const items: { key: string; label: string; href: string; tone: 'warning' | 'error' }[] = []
  if (a.kyc_pending) items.push({ key: 'kyc_pending', label: t('dash_attentionKycPending'), href: '/AddPost/Settings', tone: 'warning' })
  if (a.kyc_rejected) items.push({ key: 'kyc_rejected', label: t('dash_attentionKycRejected'), href: '/AddPost/Settings', tone: 'error' })
  if (a.pending_appeals > 0) items.push({ key: 'appeals', label: t('dash_attentionAppeals').replace('{count}', String(a.pending_appeals)), href: '/AddPost/MyAds', tone: 'warning' })
  if (a.expiring_soon > 0) items.push({ key: 'expiring', label: t('dash_attentionExpiring').replace('{count}', String(a.expiring_soon)), href: '/AddPost/MyAds', tone: 'warning' })

  if (items.length === 0) return null

  return (
    <div className="mt-2">
      <h2 className="text-sm font-semibold mb-3">{t('dash_needsAttention')}</h2>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.key}>
            <Link
              href={it.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg ring-1 ${
                it.tone === 'error'
                  ? 'bg-rose-50 ring-rose-200 dark:bg-rose-950/30 dark:ring-rose-800'
                  : 'bg-amber-50 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-800'
              }`}
            >
              <i className={`fa-solid fa-triangle-exclamation ${it.tone === 'error' ? 'text-rose-600' : 'text-amber-600'}`} aria-hidden="true" />
              <span className="text-sm">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ActivityIcon({ type }: { type: string }) {
  const map: Record<string, { icon: string; color: string }> = {
    sale: { icon: 'fa-solid fa-handshake', color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950/40' },
    review: { icon: 'fa-solid fa-star', color: 'text-amber-600 bg-amber-100 dark:bg-amber-950/40' },
    offer: { icon: 'fa-solid fa-tags', color: 'text-blue-600 bg-blue-100 dark:bg-blue-950/40' },
    message: { icon: 'fa-solid fa-comment', color: 'text-sky-600 bg-sky-100 dark:bg-sky-950/40' },
    view: { icon: 'fa-solid fa-eye', color: 'text-gray-600 bg-gray-100 dark:bg-gray-800' },
  }
  const cfg = map[type] ?? map.view
  return (
    <span className={`w-8 h-8 rounded-full grid place-items-center ${cfg.color}`}>
      <i className={cfg.icon} aria-hidden="true" />
    </span>
  )
}
