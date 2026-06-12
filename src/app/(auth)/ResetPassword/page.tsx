'use client'

import Link from 'next/link'
import { useFormik } from 'formik'
import * as Yup from 'yup'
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

export default function ResetPassword() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [success, setSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!token) setErrorMsg(t('errRequired'))
  }, [token, t])

  const schema = Yup.object({
    password: Yup.string().min(8, t('errMinPw')).required(t('errRequired')),
    password_confirmation: Yup.string()
      .oneOf([Yup.ref('password')], t('errMatch'))
      .required(t('errRequired')),
  })

  const formik = useFormik({
    initialValues: { password: '', password_confirmation: '' },
    validationSchema: schema,
    async onSubmit(values) {
      if (!token) return
      setErrorMsg(null)
      try {
        const res = await authService.resetPassword(
          token,
          values.password,
          values.password_confirmation,
        )
        if (res.success) {
          setSuccess(true)
          setTimeout(() => router.push('/Login'), 3000)
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        setErrorMsg(extractApiError(err, t('errRequired')).message)
      }
    },
  })

  return (
    <div className="container-x py-10 max-w-xl mx-auto">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <div className="auth-card">
        <h1 className="text-[20px] font-semibold text-center">{t('forgotTitle')}</h1>
        <p className="text-[14px] text-muted text-center">{t('forgotHint')}</p>

        {success ? (
          <div className="text-center space-y-5">
            <p role="status" className="text-emerald-600 text-[15px]">{t('forgotSent')}</p>
            <Link href="/Login" className="btn-outline-block">{t('back')}</Link>
          </div>
        ) : (
          <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
            {errorMsg && (
              <p role="alert" aria-live="polite" className="err-text">
                {errorMsg}
                {!token && (
                  <>
                    {' '}
                    <Link href="/ForgotPassword" className="underline font-medium">{t('sendResetLink')}</Link>
                  </>
                )}
              </p>
            )}

            <label className="block">
              <span className="input-label">{t('password')}</span>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder={t('pwPh')}
                disabled={!token}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input ${formik.touched.password && formik.errors.password ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.password && formik.errors.password)}
              />
              {formik.touched.password && formik.errors.password && (
                <p role="alert" className="err-text">{formik.errors.password}</p>
              )}
            </label>

            <label className="block">
              <span className="input-label">{t('confirmPw')}</span>
              <input
                type="password"
                name="password_confirmation"
                autoComplete="new-password"
                placeholder={t('pwPh')}
                disabled={!token}
                value={formik.values.password_confirmation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input ${formik.touched.password_confirmation && formik.errors.password_confirmation ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.password_confirmation && formik.errors.password_confirmation)}
              />
              {formik.touched.password_confirmation && formik.errors.password_confirmation && (
                <p role="alert" className="err-text">{formik.errors.password_confirmation}</p>
              )}
            </label>

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={!token || formik.isSubmitting}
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
