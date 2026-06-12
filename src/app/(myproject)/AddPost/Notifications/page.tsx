'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import { useToast } from '@/app/Context/ToastContext'
import { notificationService } from '@/services/notification.service'
import { extractApiError } from '@/lib/handleApiError'
import { isFcmConfigured } from '@/lib/firebase'
import { promptAndRegister } from '@/lib/pushRegistration'
import type { Notification } from '@/types/notification'
import type { PaginationMeta } from '@/lib/apiTypes'

const PER_PAGE = 20

function timeAgo(iso: string, lang: 'ar' | 'en'): string {
  try {
    const ms = Date.now() - new Date(iso).getTime()
    const s = Math.round(ms / 1000)
    if (s < 60) return lang === 'ar' ? 'الآن' : 'just now'
    const m = Math.round(s / 60)
    if (m < 60) return lang === 'ar' ? `منذ ${m} دقيقة` : `${m} min ago`
    const h = Math.round(m / 60)
    if (h < 24) return lang === 'ar' ? `منذ ${h} ساعة` : `${h}h ago`
    const d = Math.round(h / 24)
    return lang === 'ar' ? `منذ ${d} يوم` : `${d}d ago`
  } catch {
    return ''
  }
}

export default function NotificationsPage() {
  const { t, lang } = useTranslation()
  const { toast } = useToast()
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [items, setItems] = useState<Notification[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchPage = useCallback(
    async (targetPage: number, mode: 'all' | 'unread') => {
      setLoading(true)
      try {
        const res = await notificationService.list({
          page: targetPage,
          per_page: PER_PAGE,
          only_unread: mode === 'unread' ? true : undefined,
        })
        const incoming = res.data ?? []
        if (targetPage === 1) {
          setItems(incoming)
        } else {
          setItems((prev) => [...prev, ...incoming])
        }
        setPagination(res.pagination ?? null)
      } catch (err) {
        toast.error(extractApiError(err).message)
      } finally {
        setLoading(false)
      }
    },
    [toast],
  )

  useEffect(() => {
    setPage(1)
    fetchPage(1, tab)
  }, [tab, fetchPage])

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markRead(id)
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n)),
      )
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      const res = await notificationService.markAllRead()
      setItems((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })),
      )
      toast.success(t('notif_markAllRead'), {
        title: `${res.data.marked_read ?? 0}`,
      })
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }

  const handleLoadMore = () => {
    if (!pagination || !pagination.next_page_url) return
    const next = page + 1
    setPage(next)
    fetchPage(next, tab)
  }

  const hasUnread = items.some((n) => !n.read_at)
  const [pushState, setPushState] = useState<'unknown' | 'granted' | 'denied' | 'unsupported'>('unknown')

  useEffect(() => {
    if (!isFcmConfigured() || typeof Notification === 'undefined') {
      setPushState('unsupported')
      return
    }
    setPushState(Notification.permission === 'granted'
      ? 'granted'
      : Notification.permission === 'denied'
      ? 'denied'
      : 'unknown')
  }, [])

  const handleEnablePush = async () => {
    const ok = await promptAndRegister()
    if (ok) {
      setPushState('granted')
      toast.success(t('notif_pushEnabled'))
    } else if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
      setPushState('denied')
      toast.error(t('notif_pushDenied'))
    }
  }

  return (
    <AccountShell>
      <section className="account-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">{t('notif_title')}</h1>
          {hasUnread && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-sm text-blue-600 hover:underline"
            >
              {t('notif_markAllRead')}
            </button>
          )}
        </div>

        {pushState === 'unknown' && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 ring-1 ring-blue-200 dark:ring-blue-800 flex items-center justify-between gap-3">
            <div className="text-sm">
              <p className="font-medium">{t('notif_enablePush')}</p>
              <p className="text-muted text-xs">{t('notif_enablePushBody')}</p>
            </div>
            <button type="button" onClick={handleEnablePush} className="btn-primary btn-sm whitespace-nowrap">
              {t('notif_enablePush')}
            </button>
          </div>
        )}
        {pushState === 'denied' && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 ring-1 ring-amber-200 dark:ring-amber-800 text-sm">
            {t('notif_pushDenied')}
          </div>
        )}

        <div className="flex gap-2 mb-4 border-b border-gray-100 dark:border-gray-800">
          {(['all', 'unread'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 text-sm border-b-2 -mb-px transition ${
                tab === key
                  ? 'border-blue-600 text-blue-600 font-medium'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {key === 'all' ? t('notif_tabAll') : t('notif_tabUnread')}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          {loading && items.length === 0 && (
            <p className="py-12 text-center text-gray-500">{t('notif_loading')}</p>
          )}
          {!loading && items.length === 0 && (
            <p className="py-12 text-center text-gray-500">
              {tab === 'unread' ? t('notif_noUnread') : t('notif_empty')}
            </p>
          )}

          {items.map((n) => {
            const isUnread = !n.read_at
            const body = (
              <div
                className={`flex gap-3 p-3 rounded-lg ${
                  isUnread
                    ? 'bg-blue-50/60 dark:bg-blue-950/30'
                    : 'bg-white dark:bg-gray-900'
                } hover:bg-gray-50 dark:hover:bg-gray-800 transition`}
              >
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full ${isUnread ? 'bg-blue-500' : 'bg-transparent'}`}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{n.title}</p>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap">
                      {timeAgo(n.created_at, lang)}
                    </span>
                  </div>
                  {n.body && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{n.body}</p>}
                  {isUnread && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleMarkRead(n.id)
                      }}
                      className="text-xs text-blue-600 hover:underline mt-2"
                    >
                      {t('notif_markRead')}
                    </button>
                  )}
                </div>
              </div>
            )
            return n.action_url ? (
              <Link
                key={n.id}
                href={n.action_url}
                onClick={() => isUnread && handleMarkRead(n.id)}
                className="block"
              >
                {body}
              </Link>
            ) : (
              <div key={n.id}>{body}</div>
            )
          })}
        </div>

        {pagination?.next_page_url && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loading}
              className="btn-outline btn-md"
            >
              {loading ? '...' : t('viewMore')}
            </button>
          </div>
        )}
      </section>
    </AccountShell>
  )
}
