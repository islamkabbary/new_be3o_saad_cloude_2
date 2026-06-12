'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { authService } from '@/services/auth.service'
import { extractApiError } from '@/lib/handleApiError'
import GoogleButton from '@/app/_components/SocialLogin/GoogleButton'

interface LoginFormValues {
  email: string
  password: string
}

function EyeIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.5 0 10 7 10 7a18.46 18.46 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <path d="M2 2l20 20" />
    </svg>
  )
}

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="#1877F2">
      <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H8v-2.9h2.4V9.8c0-2.4 1.4-3.7 3.6-3.7 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.5.7-1.5 1.5v1.8h2.6l-.4 2.9h-2.2v7A10 10 0 0 0 22 12z" />
    </svg>
  )
}

export default function Login() {
  const { t } = useTranslation()
  const { setIsLoggedIn, setUser } = useContext(UserContext)
  const router = useRouter()

  const [showPw, setShowPw] = useState(false)
  const [keepLogin, setKeepLogin] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [forgotOpen, setForgotOpen] = useState(false)

  const schema = Yup.object({
    email: Yup.string().email(t('errEmail')).required(t('errRequired')),
    password: Yup.string().min(6, t('errMinPw')).required(t('errRequired')),
  })

  const formik = useFormik<LoginFormValues>({
    initialValues: { email: '', password: '' },
    validationSchema: schema,
    onSubmit: async (values) => {
      setErrorMsg(null)
      try {
        const res = await authService.login(values)
        if (res.data?.two_factor_required && res.data.session_id) {
          router.push(`/Login/TwoFactor?session=${encodeURIComponent(res.data.session_id)}`)
          return
        }
        if (res.success && res.data?.token) {
          setIsLoggedIn(true)
          if (res.data.user) setUser(res.data.user)
          router.push('/')
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        const apiErr = extractApiError(err, t('errEmail'))
        // Backend returns a localized message when email is not verified.
        // Detect the unverified case and route to the verification helper.
        if (apiErr.status === 403 || /verif/i.test(apiErr.message)) {
          router.push(`/VerifyEmail?email=${encodeURIComponent(values.email)}`)
          return
        }
        setErrorMsg(apiErr.message)
      }
    },
  })

  return (
    <>
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <div className="grid lg:grid-cols-2 gap-10 items-start py-10">
        <div className="relative hidden lg:block">
          <div className="bg-grey2/50 h-[580px] w-[536px] rounded-bl-[150px] rounded-tl-[10px]" aria-hidden="true" />
          <Image
            src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80"
            alt={t('whyAlt')}
            width={614}
            height={436}
            loading="lazy"
            className="absolute top-20 left-0 w-[614px] h-[436px] object-cover rounded-tr-[150px] shadow-card"
          />
        </div>

        <div className="px-4 sm:px-8 lg:px-0 lg:pe-20 mt-2 lg:mt-0">
          <form onSubmit={formik.handleSubmit} className="auth-card" noValidate>
            <div className="space-y-4">
              <h1 className="text-[20px] font-semibold">{t('loginTitle')}</h1>

              <div className="grid sm:grid-cols-2 gap-4">
                <GoogleButton label={t('loginGoogle')} />
                <button type="button" className="social-btn" disabled title="Coming soon">
                  <FacebookIcon />
                  <span>{t('loginFacebook')}</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
            )}

            <div className="space-y-6">
              <label className="block">
                <span className="input-label" id="lbl-email">{t('email')}</span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('emailPh')}
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`input ${formik.touched.email && formik.errors.email ? 'input-error' : ''}`}
                  aria-invalid={!!(formik.touched.email && formik.errors.email)}
                  aria-describedby="err-email"
                  aria-labelledby="lbl-email"
                />
                {formik.touched.email && formik.errors.email && (
                  <p id="err-email" role="alert" aria-live="polite" className="err-text">{formik.errors.email}</p>
                )}
              </label>

              <label className="block">
                <span className="input-label" id="lbl-pw">{t('password')}</span>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('pwPh')}
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`input input-pw ${formik.touched.password && formik.errors.password ? 'input-error' : ''}`}
                    aria-invalid={!!(formik.touched.password && formik.errors.password)}
                    aria-describedby="err-password"
                    aria-labelledby="lbl-pw"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="pw-toggle"
                    aria-label={showPw ? t('hidePw') : t('showPw')}
                    aria-pressed={showPw}
                  >
                    {showPw ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {formik.touched.password && formik.errors.password && (
                  <p id="err-password" role="alert" aria-live="polite" className="err-text">{formik.errors.password}</p>
                )}
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepLogin}
                  onChange={(e) => setKeepLogin(e.target.checked)}
                  className="peer sr-only"
                />
                <span className="checkbox-box" aria-hidden="true">
                  {keepLogin && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <span className="text-[16px] text-ink">{t('keepLogin')}</span>
              </label>
            </div>

            <div className="space-y-4">
              <button
                type="submit"
                className="btn-primary btn-block"
                disabled={formik.isSubmitting}
                aria-busy={formik.isSubmitting}
              >
                {formik.isSubmitting && <Spinner />}
                <span>{formik.isSubmitting ? t('loading') : t('loginTitle')}</span>
              </button>
              <p className="text-end">
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-[16px] text-ink hover:text-brand transition cursor-pointer"
                >
                  {t('forgotPw')}
                </button>
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-[16px] font-semibold">{t('notRegistered')}</p>
              <p className="text-[14px] text-muted">{t('registerHint')}</p>
              <Link href="/Register" className="btn-outline-block">{t('createAccount')}</Link>
            </div>
          </form>
        </div>
      </div>

      {forgotOpen && (
        <ForgotPasswordModal onClose={() => setForgotOpen(false)} />
      )}
    </>
  )
}

function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSent(false)
    try {
      await authService.forgotPassword(email)
    } catch {
      // Intentionally show the same message either way (do not leak whether
      // an email exists in our user base).
    }
    setSent(true)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-title"
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
    >
      <div className="bg-panel rounded-[10px] shadow-card p-6 sm:p-8 w-full max-w-md space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id="forgot-title" className="text-[18px] font-semibold">{t('forgotTitle')}</h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-ink cursor-pointer" aria-label={t('close')}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="text-[14px] text-muted">{t('forgotHint')}</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="input-label">{t('email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPh')}
              className="input"
              required
            />
          </label>
          {sent && (
            <p role="status" className="text-sm text-emerald-600">{t('forgotSent')}</p>
          )}
          <button type="submit" className="btn-primary btn-block">{t('sendResetLink')}</button>
        </form>
      </div>
    </div>
  )
}
