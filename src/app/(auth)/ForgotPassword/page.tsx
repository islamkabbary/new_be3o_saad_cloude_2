'use client'

import Link from 'next/link'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { authService } from '@/services/auth.service'

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

export default function ForgotPassword() {
  const { t } = useTranslation()
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const schema = Yup.object({
    email: Yup.string().email(t('errEmail')).required(t('errRequired')),
  })

  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: schema,
    async onSubmit(values) {
      setErrorMsg(null)
      try {
        await authService.forgotPassword(values.email)
      } catch {
        // Do not leak whether the email exists; show the same success message either way.
      }
      setSubmitted(true)
    },
  })

  return (
    <div className="container-x py-10 max-w-xl mx-auto">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <div className="auth-card">
        <h1 className="text-[20px] font-semibold text-center">{t('forgotTitle')}</h1>
        <p className="text-[14px] text-muted text-center">{t('forgotHint')}</p>

        {submitted ? (
          <div className="text-center space-y-5">
            <p role="status" className="text-emerald-600 text-[15px]">{t('forgotSent')}</p>
            <Link href="/Login" className="btn-outline-block">{t('back')}</Link>
          </div>
        ) : (
          <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
            {errorMsg && (
              <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
            )}

            <label className="block">
              <span className="input-label">{t('email')}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder={t('emailPh')}
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input ${formik.touched.email && formik.errors.email ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.email && formik.errors.email)}
              />
              {formik.touched.email && formik.errors.email && (
                <p role="alert" className="err-text">{formik.errors.email}</p>
              )}
            </label>

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={formik.isSubmitting}
              aria-busy={formik.isSubmitting}
            >
              {formik.isSubmitting && <Spinner />}
              <span>{formik.isSubmitting ? t('loading') : t('sendResetLink')}</span>
            </button>

            <p className="text-center">
              <Link href="/Login" className="text-[16px] text-ink hover:text-brand transition">
                {t('back')}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
