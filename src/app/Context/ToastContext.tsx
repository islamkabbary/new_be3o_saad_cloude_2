'use client'

/**
 * Lightweight toaster. No dependency. Queue-based, auto-dismiss.
 *
 * Usage:
 *   const { toast } = useToast()
 *   toast.success('Saved!')
 *   toast.error('Something went wrong')
 *   toast.info('Heads up...')
 *   toast.warning('Be careful')
 *
 * Translations: pass already-translated strings. The toaster does not call
 * t() itself so it stays decoupled from i18n.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type ToastKind = 'success' | 'error' | 'info' | 'warning'

interface ToastItem {
  id: number
  kind: ToastKind
  title?: string
  message: string
  durationMs: number
}

interface ToastContextValue {
  toast: {
    success: (message: string, opts?: ToastOptions) => void
    error: (message: string, opts?: ToastOptions) => void
    info: (message: string, opts?: ToastOptions) => void
    warning: (message: string, opts?: ToastOptions) => void
    show: (kind: ToastKind, message: string, opts?: ToastOptions) => void
    dismiss: (id: number) => void
  }
}

interface ToastOptions {
  title?: string
  durationMs?: number
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

let nextId = 1

const DEFAULT_DURATION_MS = 4000

const KIND_COLORS: Record<ToastKind, { bg: string; ring: string; icon: string; iconBg: string }> = {
  success: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', ring: 'ring-emerald-200 dark:ring-emerald-800', icon: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-100 dark:bg-emerald-900/40' },
  error:   { bg: 'bg-rose-50 dark:bg-rose-950/40',       ring: 'ring-rose-200 dark:ring-rose-800',       icon: 'text-rose-600 dark:text-rose-400',       iconBg: 'bg-rose-100 dark:bg-rose-900/40' },
  info:    { bg: 'bg-sky-50 dark:bg-sky-950/40',         ring: 'ring-sky-200 dark:ring-sky-800',         icon: 'text-sky-600 dark:text-sky-400',         iconBg: 'bg-sky-100 dark:bg-sky-900/40' },
  warning: { bg: 'bg-amber-50 dark:bg-amber-950/40',     ring: 'ring-amber-200 dark:ring-amber-800',     icon: 'text-amber-600 dark:text-amber-400',     iconBg: 'bg-amber-100 dark:bg-amber-900/40' },
}

const KIND_ICONS: Record<ToastKind, string> = {
  success: 'fa-solid fa-circle-check',
  error: 'fa-solid fa-circle-exclamation',
  info: 'fa-solid fa-circle-info',
  warning: 'fa-solid fa-triangle-exclamation',
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const show = useCallback(
    (kind: ToastKind, message: string, opts?: ToastOptions) => {
      const id = nextId++
      const item: ToastItem = {
        id,
        kind,
        message,
        title: opts?.title,
        durationMs: opts?.durationMs ?? DEFAULT_DURATION_MS,
      }
      setItems((prev) => [...prev, item])
    },
    [],
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      toast: {
        success: (m, o) => show('success', m, o),
        error: (m, o) => show('error', m, o),
        info: (m, o) => show('info', m, o),
        warning: (m, o) => show('warning', m, o),
        show,
        dismiss,
      },
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

function ToastViewport({
  items,
  onDismiss,
}: {
  items: ToastItem[]
  onDismiss: (id: number) => void
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed z-[9999] top-4 end-4 flex flex-col gap-2 w-[min(380px,calc(100vw-2rem))] pointer-events-none"
    >
      {items.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={() => onDismiss(item.id)} />
      ))}
    </div>
  )
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, item.durationMs)
    return () => window.clearTimeout(timer)
  }, [item.durationMs, onDismiss])

  const palette = KIND_COLORS[item.kind]
  const icon = KIND_ICONS[item.kind]

  return (
    <div
      role={item.kind === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex items-start gap-3 p-3 rounded-xl shadow-lg ring-1 ${palette.bg} ${palette.ring}`}
    >
      <span className={`inline-flex w-8 h-8 items-center justify-center rounded-full ${palette.iconBg}`}>
        <i className={`${icon} ${palette.icon}`} aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-0">
        {item.title && (
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {item.title}
          </p>
        )}
        <p className="text-sm text-gray-700 dark:text-gray-200 break-words">{item.message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
      >
        <i className="fa-solid fa-xmark" aria-hidden="true" />
      </button>
    </div>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return ctx
}
