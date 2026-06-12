'use client'

/**
 * Global report modal. Trigger from anywhere with `useReport().open({ type, id })`.
 *
 * Renders nothing until opened. Submits via reportService.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from './I18nContext'
import { useToast } from './ToastContext'
import { reportService } from '@/services/report.service'
import { extractApiError } from '@/lib/handleApiError'
import type { ReportReason, ReportTargetType } from '@/types/report'

interface ReportTarget {
  type: ReportTargetType
  id: number
  label?: string
}

interface ReportContextValue {
  open: (target: ReportTarget) => void
}

const ReportContext = createContext<ReportContextValue | undefined>(undefined)

const REASONS: ReportReason[] = ['spam', 'fake', 'scam', 'inappropriate', 'duplicate', 'harassment', 'other']

export default function ReportProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [target, setTarget] = useState<ReportTarget | null>(null)
  const [reason, setReason] = useState<ReportReason>('spam')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)

  const open = useCallback((tg: ReportTarget) => {
    setTarget(tg)
    setReason('spam')
    setDescription('')
  }, [])

  const close = () => setTarget(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!target) return
    setBusy(true)
    try {
      await reportService.create({
        type: target.type,
        id: target.id,
        reason,
        description: description.trim() || undefined,
      })
      toast.success(t('rpt_submitted'))
      close()
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const value = useMemo(() => ({ open }), [open])

  const titles: Record<ReportTargetType, string> = {
    ad: t('rpt_targetAd'),
    user: t('rpt_targetUser'),
    message: t('rpt_targetMessage'),
    review: t('rpt_targetReview'),
  }

  const reasonLabels: Record<ReportReason, string> = {
    spam: t('rpt_reasonSpam'),
    fake: t('rpt_reasonFake'),
    scam: t('rpt_reasonScam'),
    inappropriate: t('rpt_reasonInappropriate'),
    duplicate: t('rpt_reasonDuplicate'),
    harassment: t('rpt_reasonHarassment'),
    other: t('rpt_reasonOther'),
  }

  return (
    <ReportContext.Provider value={value}>
      {children}
      {target && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[9998] bg-black/50 grid place-items-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-1">{titles[target.type]}</h2>
            {target.label && <p className="text-sm text-muted mb-4">{target.label}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('rpt_reason')}</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as ReportReason)}
                  className="input-search w-full"
                >
                  {REASONS.map((r) => (
                    <option key={r} value={r}>{reasonLabels[r]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('rpt_description')}</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('rpt_descriptionPlaceholder')}
                  className="input-search w-full min-h-[100px]"
                  maxLength={1000}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={close} className="btn-outline btn-sm">
                  ×
                </button>
                <button type="submit" disabled={busy} className="btn-primary btn-sm">
                  {t('rpt_submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ReportContext.Provider>
  )
}

export function useReport(): ReportContextValue {
  const ctx = useContext(ReportContext)
  if (!ctx) throw new Error('useReport must be used within ReportProvider')
  return ctx
}
