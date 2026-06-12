'use client'

/**
 * Notification bell with unread badge + dropdown of latest 5.
 * Polls unread-count every 30s. (Echo real-time in Phase 2.)
 *
 * Hides itself when the user is not logged in.
 */
import Link from 'next/link'
import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { notificationService } from '@/services/notification.service'
import type { Notification } from '@/types/notification'

const POLL_INTERVAL_MS = 30_000

function timeAgo(iso: string, lang: 'ar' | 'en'): string {
  try {
    const ms = Date.now() - new Date(iso).getTime()
    const s = Math.round(ms / 1000)
    if (s < 60) return lang === 'ar' ? 'الآن' : 'just now'
    const m = Math.round(s / 60)
    if (m < 60) return lang === 'ar' ? `منذ ${m} د` : `${m}m`
    const h = Math.round(m / 60)
    if (h < 24) return lang === 'ar' ? `منذ ${h} س` : `${h}h`
    const d = Math.round(h / 24)
    return lang === 'ar' ? `منذ ${d} ي` : `${d}d`
  } catch {
    return ''
  }
}

export default function NotificationBell() {
  const { t, lang } = useTranslation()
  const { isLoggedIn } = useContext(UserContext)
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [loadingItems, setLoadingItems] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Poll unread count when logged in.
  useEffect(() => {
    if (!isLoggedIn) {
      setUnread(0)
      return
    }
    let canceled = false
    const fetchCount = async () => {
      try {
        const res = await notificationService.unreadCount()
        if (!canceled) setUnread(res.data.unread ?? 0)
      } catch {
        /* silent — bell tolerates network blips */
      }
    }
    fetchCount()
    const id = window.setInterval(fetchCount, POLL_INTERVAL_MS)
    return () => {
      canceled = true
      window.clearInterval(id)
    }
  }, [isLoggedIn])

  // Fetch latest 5 when dropdown opens.
  const loadItems = useCallback(async () => {
    setLoadingItems(true)
    try {
      const res = await notificationService.list({ per_page: 5 })
      setItems(res.data ?? [])
    } catch {
      setItems([])
    } finally {
      setLoadingItems(false)
    }
  }, [])

  useEffect(() => {
    if (open && isLoggedIn) {
      loadItems()
    }
  }, [open, isLoggedIn, loadItems])

  // Close on outside click.
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead()
      setUnread(0)
      setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })))
    } catch {
      /* swallow */
    }
  }

  if (!isLoggedIn) return null

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t('notif_bellTooltip')}
        title={t('notif_bellTooltip')}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <i className="fa-regular fa-bell text-lg" aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-label={`${unread} unread`}
            className="absolute -top-0.5 end-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] bg-rose-600 text-white text-center"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-[320px] max-w-[95vw] bg-white dark:bg-gray-900 rounded-xl shadow-2xl ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <h3 className="text-sm font-semibold">{t('notif_title')}</h3>
            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:underline"
              >
                {t('notif_markAllRead')}
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {loadingItems && (
              <p className="px-4 py-6 text-sm text-gray-500">{t('notif_loading')}</p>
            )}
            {!loadingItems && items.length === 0 && (
              <p className="px-4 py-6 text-sm text-gray-500">{t('notif_empty')}</p>
            )}
            {!loadingItems &&
              items.map((n) => {
                const isUnread = !n.read_at
                const content = (
                  <div className={`px-4 py-3 flex gap-3 ${isUnread ? 'bg-blue-50/60 dark:bg-blue-950/30' : ''} hover:bg-gray-50 dark:hover:bg-gray-800 transition`}>
                    <span
                      className={`mt-1 w-2 h-2 rounded-full ${isUnread ? 'bg-blue-500' : 'bg-transparent'}`}
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      {n.body && <p className="text-xs text-gray-500 line-clamp-2">{n.body}</p>}
                      <p className="text-[11px] text-gray-400 mt-1">{timeAgo(n.created_at, lang)}</p>
                    </div>
                  </div>
                )
                return n.action_url ? (
                  <Link
                    key={n.id}
                    href={n.action_url}
                    onClick={() => setOpen(false)}
                    className="block"
                  >
                    {content}
                  </Link>
                ) : (
                  <div key={n.id}>{content}</div>
                )
              })}
          </div>

          <Link
            href="/AddPost/Notifications"
            onClick={() => setOpen(false)}
            className="block px-4 py-3 text-center text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 border-t border-gray-100 dark:border-gray-800"
          >
            {t('notif_seeAll')}
          </Link>
        </div>
      )}
    </div>
  )
}
