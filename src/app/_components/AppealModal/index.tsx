'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { moderationService } from '@/services/moderation.service'
import { extractApiError } from '@/lib/handleApiError'
import type { MyAdModeration } from '@/types/moderation'

interface Props {
  adId: number
  onClose: () => void
  onSubmitted?: () => void
}

export default function AppealModal({ adId, onClose, onSubmitted }: Props) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<MyAdModeration | null>(null)
  const [loadingStatus, setLoadingStatus] = useState(true)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoadingStatus(true)
      try {
        const res = await moderationService.getStatus(adId)
        if (!canceled) setStatus(res.data.moderation)
      } catch {
        // status 404 means no decisions yet
      } finally {
        if (!canceled) setLoadingStatus(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [adId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (reason.trim().length < 10) {
      toast.warning(t('mod_appealReasonPlaceholder'))
      return
    }
    setBusy(true)
    try {
      const res = await moderationService.submitAppeal(adId, reason.trim())
      setStatus(res.data.moderation)
      setReason('')
      toast.success(t('mod_appealSubmitted'))
      onSubmitted?.()
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9998] bg-black/50 grid place-items-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">{t('mod_appealTitle')}</h2>

        {loadingStatus ? (
          <p className="text-muted">...</p>
        ) : (
          <>
            {status?.reason && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 ring-1 ring-rose-200 dark:ring-rose-800">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase mb-1">
                  {t('kyc_rejectionReason')}
                </p>
                <p className="text-sm">{status.reason}</p>
              </div>
            )}

            {status?.can_appeal === false ? (
              <p className="text-sm text-muted">{t('mod_cannotAppeal')}</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('mod_appealReason')}</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={t('mod_appealReasonPlaceholder')}
                    className="input-search w-full min-h-[120px]"
                    maxLength={2000}
                    minLength={10}
                    required
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={onClose} className="btn-outline btn-sm">×</button>
                  <button type="submit" disabled={busy || reason.trim().length < 10} className="btn-primary btn-sm">
                    {t('mod_appealSubmit')}
                  </button>
                </div>
              </form>
            )}

            {status?.appeals && status.appeals.length > 0 && (
              <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-4">
                <h3 className="text-sm font-semibold mb-2">{t('mod_appealHistory')}</h3>
                <ul className="space-y-2">
                  {status.appeals.map((a) => {
                    const tone =
                      a.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        : a.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                    const statusLbl =
                      a.status === 'approved' ? t('mod_appealApproved') : a.status === 'rejected' ? t('mod_appealRejected') : t('mod_appealPending')
                    return (
                      <li key={a.id} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900/40">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${tone}`}>{statusLbl}</span>
                          <span className="text-xs text-muted">{new Date(a.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm">{a.reason}</p>
                        {a.admin_response && (
                          <div className="mt-2 ps-3 border-s-2 border-gray-300 dark:border-gray-600">
                            <p className="text-xs font-semibold text-muted">{t('mod_appealAdminResponse')}</p>
                            <p className="text-sm">{a.admin_response}</p>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
