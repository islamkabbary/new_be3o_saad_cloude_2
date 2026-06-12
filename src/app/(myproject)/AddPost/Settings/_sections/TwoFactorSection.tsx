'use client'

import { useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { twoFactorService } from '@/services/twoFactor.service'
import { extractApiError } from '@/lib/handleApiError'
import type { TwoFactorSetup } from '@/types/twoFactor'

interface Props {
  enabled: boolean
  onChange: (enabled: boolean) => void
}

export default function TwoFactorSection({ enabled, onChange }: Props) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [setupData, setSetupData] = useState<TwoFactorSetup | null>(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [disableMode, setDisableMode] = useState(false)

  const handleEnable = async () => {
    setBusy(true)
    try {
      const res = await twoFactorService.enable()
      setSetupData(res.data)
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const handleConfirm = async () => {
    if (!code.trim()) return
    setBusy(true)
    try {
      await twoFactorService.confirm(code.trim())
      onChange(true)
      setSetupData(null)
      setCode('')
      toast.success(t('tfa_enabledToast'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const handleDisable = async () => {
    if (!code.trim()) return
    setBusy(true)
    try {
      await twoFactorService.disable(code.trim())
      onChange(false)
      setDisableMode(false)
      setCode('')
      toast.success(t('tfa_disabledToast'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
      <h2 className="text-lg font-semibold mb-2">{t('tfa_title')}</h2>
      <p className="text-sm text-muted mb-4">{t('tfa_intro')}</p>

      {!setupData && !disableMode && (
        <div className="flex items-center gap-3">
          <span className={`text-sm font-medium ${enabled ? 'text-emerald-600' : 'text-rose-600'}`}>
            {enabled ? t('tfa_enabled') : t('tfa_disabled')}
          </span>
          <button
            type="button"
            onClick={enabled ? () => setDisableMode(true) : handleEnable}
            disabled={busy}
            className="btn-outline btn-sm"
          >
            {enabled ? t('tfa_disable') : t('tfa_enable')}
          </button>
        </div>
      )}

      {setupData && (
        <div className="space-y-3">
          <p className="text-sm">{t('tfa_setupStep1')}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setupData.qr_url} alt="2FA QR" className="w-44 h-44 bg-white p-2 rounded-lg ring-1 ring-gray-200" />
          <p className="text-xs text-muted">
            {t('tfa_manualSecret')} <code className="font-mono">{setupData.secret}</code>
          </p>
          <p className="text-sm">{t('tfa_setupStep2')}</p>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('tfa_codeLbl')}
            className="input-search max-w-[200px]"
          />
          {setupData.recovery_codes && setupData.recovery_codes.length > 0 && (
            <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 ring-1 ring-amber-200 dark:ring-amber-800">
              <p className="text-sm font-medium mb-1">{t('tfa_recoveryCodes')}</p>
              <p className="text-xs text-muted mb-2">{t('tfa_recoveryWarn')}</p>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                {setupData.recovery_codes.map((c) => (
                  <span key={c} className="px-2 py-1 bg-white dark:bg-gray-900 rounded">{c}</span>
                ))}
              </div>
            </div>
          )}
          <button type="button" onClick={handleConfirm} disabled={busy || !code.trim()} className="btn-primary btn-sm">
            {t('tfa_confirm')}
          </button>
        </div>
      )}

      {disableMode && (
        <div className="space-y-3">
          <p className="text-sm">{t('tfa_disableConfirm')}</p>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('tfa_codeLbl')}
            className="input-search max-w-[200px]"
          />
          <div className="flex gap-2">
            <button type="button" onClick={handleDisable} disabled={busy || !code.trim()} className="btn-primary btn-sm">
              {t('tfa_disable')}
            </button>
            <button type="button" onClick={() => { setDisableMode(false); setCode('') }} className="btn-outline btn-sm">
              ×
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
