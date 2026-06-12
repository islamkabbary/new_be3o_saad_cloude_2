'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { kycService } from '@/services/kyc.service'
import { extractApiError } from '@/lib/handleApiError'
import type { KycSubmission, KycDocumentType } from '@/types/kyc'

const DOCUMENT_TYPES: KycDocumentType[] = ['id', 'passport', 'driving_license', 'business_license', 'trade_register']

export default function KycSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [kyc, setKyc] = useState<KycSubmission | null>(null)
  const [loading, setLoading] = useState(true)
  const [docType, setDocType] = useState<KycDocumentType>('id')
  const [docFile, setDocFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await kycService.status()
        if (!canceled) setKyc(res.data.kyc)
      } catch {
        // status 404 is OK — no submission yet
      } finally {
        if (!canceled) setLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!docFile) {
      toast.warning(t('kyc_uploadDoc'))
      return
    }
    setSubmitting(true)
    try {
      const res = await kycService.submit({
        document_type: docType,
        document: docFile,
        selfie: selfieFile,
      })
      setKyc(res.data.kyc)
      setShowForm(false)
      setDocFile(null)
      setSelfieFile(null)
      toast.success(t('kyc_submitted'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setSubmitting(false)
    }
  }

  const docLabel: Record<KycDocumentType, string> = {
    id: t('kyc_docId'),
    passport: t('kyc_docPassport'),
    driving_license: t('kyc_docDriving'),
    business_license: t('kyc_docBusiness'),
    trade_register: t('kyc_docTrade'),
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
      <h2 className="text-lg font-semibold mb-2">{t('kyc_title')}</h2>
      <p className="text-sm text-muted mb-4">{t('kyc_intro')}</p>

      {loading ? (
        <p className="text-muted">...</p>
      ) : kyc && !showForm ? (
        <div className="space-y-2">
          <StatusBadge status={kyc.status} />
          {kyc.status === 'rejected' && kyc.rejection_reason && (
            <p className="text-sm text-rose-600">
              {t('kyc_rejectionReason')}: {kyc.rejection_reason}
            </p>
          )}
          {(kyc.status === 'rejected' || kyc.status === 'approved') && (
            <button type="button" onClick={() => setShowForm(true)} className="btn-outline btn-sm">
              {kyc.status === 'rejected' ? t('kyc_resubmit') : t('kyc_submit')}
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('kyc_documentType')}</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as KycDocumentType)}
              className="input-search max-w-[300px]"
            >
              {DOCUMENT_TYPES.map((d) => (
                <option key={d} value={d}>{docLabel[d]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('kyc_uploadDoc')}</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
              className="text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {t('kyc_uploadSelfie')} <span className="text-xs text-muted">({t('kyc_optional')})</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
              className="text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="btn-primary btn-sm">
              {t('kyc_submit')}
            </button>
            {showForm && kyc && (
              <button type="button" onClick={() => setShowForm(false)} className="btn-outline btn-sm">
                ×
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  )
}

function StatusBadge({ status }: { status: KycSubmission['status'] }) {
  const { t } = useTranslation()
  const styles: Record<KycSubmission['status'], string> = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
    in_review: 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
    approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
    rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
  }
  const labels: Record<KycSubmission['status'], string> = {
    pending: t('kyc_statusPending'),
    in_review: t('kyc_statusInReview'),
    approved: t('kyc_statusApproved'),
    rejected: t('kyc_statusRejected'),
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}
