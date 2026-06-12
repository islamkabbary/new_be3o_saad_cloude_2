'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useUser } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { authService } from '@/services/auth.service'
import { extractApiError } from '@/lib/handleApiError'

export default function VerifyEmailBanner() {
  const { user, isLoggedIn } = useUser()
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isLoggedIn || !user) return null
  if (user.email_verified_at) return null

  async function handleResend() {
    if (!user?.email || busy) return
    setBusy(true)
    setSent(false)
    setError(null)
    try {
      await authService.resendVerification(user.email)
      setSent(true)
    } catch (err) {
      setError(extractApiError(err, t('errRequired')).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-4 rounded-[10px] border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="font-semibold text-[15px]">{t('verifyEmailRequired')}</p>
          <p className="text-[13px] opacity-80">{user.email}</p>
          {sent && (
            <p role="status" className="text-emerald-700 text-[13px] mt-1">
              {t('verifyEmailResent')}
            </p>
          )}
          {error && (
            <p role="alert" className="text-red-700 text-[13px] mt-1">{error}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResend}
            disabled={busy}
            className="rounded-md bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 text-[13px] font-medium disabled:opacity-60 cursor-pointer transition"
          >
            {busy ? t('loading') : t('resendVerification')}
          </button>
          <Link
            href={`/VerifyEmail?email=${encodeURIComponent(user.email)}`}
            className="text-[13px] underline hover:opacity-80"
          >
            {t('verifyEmailHelp')}
          </Link>
        </div>
      </div>
    </div>
  )
}
