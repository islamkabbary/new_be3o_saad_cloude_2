'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import { authService } from '@/services/auth.service'
import { extractApiError } from '@/lib/handleApiError'

interface RegisterFormValues {
  fullName: string
  email: string
  password: string
  confirm: string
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

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.2-2 2.9v2.4h3.2c1.9-1.7 3-4.3 3-7.1z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.4c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.5C4.7 19.7 8.1 22 12 22z" />
      <path fill="#FBBC04" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5L6.4 14z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3.1 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5l3.3 2.5C7.2 7.7 9.4 6 12 6z" />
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

export default function Register() {
  const { t } = useTranslation()
  const router = useRouter()

  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const schema = Yup.object({
    fullName: Yup.string().required(t('errRequired')),
    email: Yup.string().email(t('errEmail')).required(t('errRequired')),
    password: Yup.string().min(6, t('errMinPw')).required(t('errRequired')),
    confirm: Yup.string()
      .oneOf([Yup.ref('password')], t('errMatch'))
      .required(t('errRequired')),
  })

  const formik = useFormik<RegisterFormValues>({
    initialValues: { fullName: '', email: '', password: '', confirm: '' },
    validationSchema: schema,
    onSubmit: async (values) => {
      setErrorMsg(null)
      try {
        const res = await authService.register({
          name: values.fullName,
          email: values.email,
          password: values.password,
          password_confirmation: values.confirm,
        })
        if (res.success) {
          router.push(`/VerifyEmail?email=${encodeURIComponent(values.email)}&sent=1`)
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        const apiErr = extractApiError(err, t('errEmail'))
        // Surface the first field error (email taken, password weak, etc.) if present.
        const firstField = Object.values(apiErr.fieldErrors)[0]
        setErrorMsg(firstField || apiErr.message)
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
              <h1 className="text-[20px] font-semibold">{t('signupTitle')}</h1>

              <div className="grid sm:grid-cols-2 gap-4">
                <button type="button" className="social-btn" disabled title="Coming soon">
                  <GoogleIcon />
                  <span>{t('signupGoogle')}</span>
                </button>
                <button type="button" className="social-btn" disabled title="Coming soon">
                  <FacebookIcon />
                  <span>{t('signupFacebook')}</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
            )}

            <div className="space-y-6">
              <label className="block">
                <span className="input-label" id="lbl-name">{t('fullName')}</span>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder={t('fullNamePh')}
                  value={formik.values.fullName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`input ${formik.touched.fullName && formik.errors.fullName ? 'input-error' : ''}`}
                  aria-invalid={!!(formik.touched.fullName && formik.errors.fullName)}
                  aria-describedby="err-fullName"
                  aria-labelledby="lbl-name"
                />
                {formik.touched.fullName && formik.errors.fullName && (
                  <p id="err-fullName" role="alert" aria-live="polite" className="err-text">{formik.errors.fullName}</p>
                )}
              </label>

              <label className="block">
                <span className="input-label" id="lbl-email">{t('emailReq')}</span>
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
                <span className="input-label" id="lbl-pw">{t('passwordReq')}</span>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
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

              <label className="block">
                <span className="input-label" id="lbl-confirm">{t('confirmPw')}</span>
                <div className="relative">
                  <input
                    id="confirm"
                    name="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('pwPh')}
                    value={formik.values.confirm}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`input input-pw ${formik.touched.confirm && formik.errors.confirm ? 'input-error' : ''}`}
                    aria-invalid={!!(formik.touched.confirm && formik.errors.confirm)}
                    aria-describedby="err-confirm"
                    aria-labelledby="lbl-confirm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="pw-toggle"
                    aria-label={showConfirm ? t('hidePw') : t('showPw')}
                    aria-pressed={showConfirm}
                  >
                    {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {formik.touched.confirm && formik.errors.confirm && (
                  <p id="err-confirm" role="alert" aria-live="polite" className="err-text">{formik.errors.confirm}</p>
                )}
              </label>
            </div>

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={formik.isSubmitting}
              aria-busy={formik.isSubmitting}
            >
              {formik.isSubmitting && <Spinner />}
              <span>{formik.isSubmitting ? t('loading') : t('signupTitle')}</span>
            </button>

            <div className="space-y-3 pt-2">
              <p className="text-[16px] font-semibold">{t('alreadyAcc')}</p>
              <p className="text-[14px] text-muted">{t('loginHint')}</p>
              <Link href="/Login" className="btn-outline-block">{t('login')}</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
