'use client'

import { useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { erasureService } from '@/services/erasure.service'
import { extractApiError } from '@/lib/handleApiError'
import type { ErasureRequest } from '@/types/dataExport'

export default function EraseSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [pending, setPending] = useState<ErasureRequest | null>(null)
  const [busy, setBusy] = useState(false)

  const handleRequest = async () => {
    if (!window.confirm(t('dexp_eraseConfirm') + '?')) return
    setBusy(true)
    try {
      const res = await erasureService.request()
      setPending(res.data)
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const handleCancel = async () => {
    setBusy(true)
    try {
      await erasureService.cancel()
      setPending(null)
      toast.success(t('dexp_eraseCanceled'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-rose-200 dark:ring-rose-800 bg-rose-50/40 dark:bg-rose-950/20">
      <h2 className="text-lg font-semibold mb-2 text-rose-700 dark:text-rose-400">
        <i className="fa-solid fa-triangle-exclamation me-2" />
        {t('dexp_eraseTitle')}
      </h2>
      <p className="text-sm text-muted mb-4">
        {t('dexp_eraseIntro').replace('{days}', String(pending?.cooldown_days ?? 30))}
      </p>

      {pending ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            {t('dexp_erasePending').replace('{date}', new Date(pending.pending_deletion_at).toLocaleDateString())}
          </p>
          <button type="button" onClick={handleCancel} disabled={busy} className="btn-primary btn-sm">
            {t('dexp_eraseCancel')}
          </button>
        </div>
      ) : (
        <button type="button" onClick={handleRequest} disabled={busy} className="btn-outline btn-sm text-rose-600 border-rose-600">
          {t('dexp_eraseConfirm')}
        </button>
      )}
    </section>
  )
}
