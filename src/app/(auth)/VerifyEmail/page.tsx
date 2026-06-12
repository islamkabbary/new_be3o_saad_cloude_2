'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { authService } from '@/services/auth.service'
import { extractApiError } from '@/lib/handleApiError'

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

type Status = 'idle' | 'verifying' | 'verified' | 'error'

export default function VerifyEmail() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email')
  const justSent = searchParams.get('sent') === '1'

  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [resendBusy, setResendBusy] = useState(false)
  const [resendSent, setResendSent] = useState(false)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    void (async () => {
      try {
        const res = await authService.verifyEmail(token)
        if (cancelled) return
        if (res.success) {
          setStatus('verified')
          setTimeout(() => router.push('/Login'), 3000)
        } else {
          setStatus('error')
          setErrorMsg(res.message || t('tokenExpired'))
        }
      } catch (err) {
        if (cancelled) return
        setStatus('error')
        setErrorMsg(extractApiError(err, t('tokenExpired')).message)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token, router, t])

  async function handleResend() {
    if (!email || resendBusy) return
    setResendBusy(true)
    setResendSent(false)
    setErrorMsg(null)
    try {
      await authService.resendVerification(email)
      setResendSent(true)
    } catch (err) {
      setErrorMsg(extractApiError(err, t('errRequired')).message)
    } finally {
      setResendBusy(false)
    }
  }

  return (
    <div className="container-x py-10 max-w-xl mx-auto">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <div className="auth-card space-y-5">
        <h1 className="text-[20px] font-semibold text-center">{t('verifyEmailTitle')}</h1>

        {status === 'verifying' && (
          <div className="flex items-center justify-center gap-3 py-6">
            <Spinner />
            <span>{t('verifying')}</span>
          </div>
        )}

        {status === 'verified' && (
          <div className="text-center space-y-4">
            <p role="status" className="text-emerald-600 text-[15px]">{t('verifyEmailSuccess')}</p>
            <Link href="/Login" className="btn-outline-block">{t('login')}</Link>
          </div>
        )}

        {status === 'idle' && (
          <div className="space-y-4 text-center">
            <p className="text-[14px] text-muted">
              {justSent ? t('verifyEmailSentHint') : t('verifyEmailRequired')}
            </p>
            {email && (
              <p className="text-[14px]"><strong>{email}</strong></p>
            )}
            {resendSent && (
              <p role="status" className="text-emerald-600 text-[14px]">{t('verifyEmailResent')}</p>
            )}
            {errorMsg && (
              <p role="alert" className="err-text">{errorMsg}</p>
            )}
            <button
              type="button"
              onClick={handleResend}
              disabled={!email || resendBusy}
              className="btn-primary btn-block"
              aria-busy={resendBusy}
            >
              {resendBusy && <Spinner />}
              <span>{resendBusy ? t('loading') : t('resendVerification')}</span>
            </button>
            <Link href="/Login" className="text-[14px] text-ink hover:text-brand transition">
              {t('back')}
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 text-center">
            <p role="alert" className="err-text">{errorMsg || t('tokenExpired')}</p>
            {email ? (
              <>
                {resendSent ? (
                  <p role="status" className="text-emerald-600 text-[14px]">{t('verifyEmailResent')}</p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendBusy}
                    className="btn-primary btn-block"
                  >
                    {resendBusy && <Spinner />}
                    <span>{resendBusy ? t('loading') : t('resendVerification')}</span>
                  </button>
                )}
              </>
            ) : (
              <Link href="/Login" className="btn-outline-block">{t('login')}</Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
