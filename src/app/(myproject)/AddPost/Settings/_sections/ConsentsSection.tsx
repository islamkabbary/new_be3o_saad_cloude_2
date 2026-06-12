'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { consentService } from '@/services/consent.service'
import { legalService } from '@/services/legal.service'
import { extractApiError } from '@/lib/handleApiError'
import type { Consent, ConsentType } from '@/types/consent'
import type { LegalVersions } from '@/types/legal'

const TYPES: ConsentType[] = ['terms', 'privacy', 'marketing', 'analytics', 'cookies']

export default function ConsentsSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [consents, setConsents] = useState<Consent[]>([])
  const [versions, setVersions] = useState<LegalVersions | null>(null)
  const [loading, setLoading] = useState(true)
  const [busyType, setBusyType] = useState<ConsentType | null>(null)

  const labels: Record<ConsentType, string> = {
    terms: t('cons_terms'),
    privacy: t('cons_privacy'),
    marketing: t('cons_marketing'),
    analytics: t('cons_analytics'),
    cookies: t('cons_cookies'),
  }

  const activeByType = useMemo(() => {
    const map: Partial<Record<ConsentType, Consent>> = {}
    for (const c of consents) {
      if (c.is_active) map[c.type] = c
    }
    return map
  }, [consents])

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const [cRes, vRes] = await Promise.all([
          consentService.list({ per_page: 50 }),
          legalService.versions().catch(() => null),
        ])
        if (!canceled) {
          setConsents(cRes.data ?? [])
          if (vRes) setVersions(vRes.data.versions)
        }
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

  const handleToggle = async (type: ConsentType, on: boolean) => {
    setBusyType(type)
    try {
      if (on) {
        const version = versions?.[type]?.version
        const res = await consentService.accept({ type, version })
        setConsents((prev) => [res.data.consent, ...prev.filter((c) => c.type !== type)])
        toast.success(t('cons_acceptedToast'))
      } else {
        await consentService.revoke(type)
        setConsents((prev) => prev.map((c) => (c.type === type ? { ...c, is_active: false } : c)))
        toast.info(t('cons_revokedToast'))
      }
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusyType(null)
    }
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
      <h2 className="text-lg font-semibold mb-2">{t('cons_title')}</h2>
      <p className="text-sm text-muted mb-4">{t('cons_intro')}</p>

      {loading && <p className="text-muted">...</p>}

      <ul className="space-y-2">
        {TYPES.map((type) => {
          const current = activeByType[type]
          const accepted = !!current
          const version = current?.version ?? versions?.[type]?.version
          return (
            <li key={type} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/40">
              <div>
                <p className="text-sm font-medium">{labels[type]}</p>
                {version && (
                  <p className="text-xs text-muted">{t('cons_version').replace('{v}', version)}</p>
                )}
              </div>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={accepted}
                  disabled={busyType === type}
                  onChange={(e) => handleToggle(type, e.target.checked)}
                />
                <span className="relative w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer-checked:bg-blue-600 transition">
                  <span className="absolute top-0.5 start-0.5 w-5 h-5 bg-white rounded-full transition peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
