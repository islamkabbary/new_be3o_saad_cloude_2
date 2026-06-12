'use client'

import { useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { dataExportService } from '@/services/dataExport.service'
import { extractApiError } from '@/lib/handleApiError'
import type { DataExportJob } from '@/types/dataExport'

export default function DataExportSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [job, setJob] = useState<DataExportJob | null>(null)
  const [busy, setBusy] = useState(false)

  const handleRequest = async () => {
    setBusy(true)
    try {
      const res = await dataExportService.request()
      setJob(res.data)
      toast.success(t('dexp_requested'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
      <h2 className="text-lg font-semibold mb-2">{t('dexp_title')}</h2>
      <p className="text-sm text-muted mb-4">{t('dexp_intro')}</p>

      {job?.status === 'ready' && job.download_token ? (
        <a
          href={dataExportService.buildDownloadUrl(job.download_token)}
          className="btn-primary btn-sm"
          download
        >
          {t('dexp_download')}
        </a>
      ) : job ? (
        <p className="text-sm text-blue-600">
          <i className="fa-solid fa-circle-info me-1" />
          {t('dexp_requested')}
        </p>
      ) : (
        <button type="button" onClick={handleRequest} disabled={busy} className="btn-outline btn-sm">
          {t('dexp_request')}
        </button>
      )}
    </section>
  )
}
