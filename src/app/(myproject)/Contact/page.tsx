'use client'

import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import api from '@/lib/api'
import { useTranslation } from '@/app/Context/I18nContext'

interface ContactValues {
  name: string
  email: string
  subject: string
  message: string
}

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

export default function Contact() {
  const { t } = useTranslation()
  const [sent, setSent] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const schema = Yup.object({
    name: Yup.string().required(t('errRequired')),
    email: Yup.string().email(t('errEmail')).required(t('errRequired')),
    subject: Yup.string().required(t('errRequired')),
    message: Yup.string().required(t('errRequired')),
  })

  const formik = useFormik<ContactValues>({
    initialValues: { name: '', email: '', subject: '', message: '' },
    validationSchema: schema,
    async onSubmit(values, helpers) {
      setSent(false)
      setErrorMsg(null)
      try {
        await api.post('/contact', values)
        setSent(true)
        helpers.resetForm()
      } catch (err) {
        const axiosError = err as { response?: { data?: { message?: string } } }
        setErrorMsg(axiosError?.response?.data?.message ?? t('errRequired'))
      }
    },
  })

  return (
    <main id="main" className="container-x py-10">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <header className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="h-section mb-4">{t('contactTitle')}</h1>
        <p className="text-[14px] sm:text-[15px] text-muted">{t('contactLead')}</p>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-6 items-start">
        <aside className="card p-6 sm:p-8 space-y-6" aria-label={t('contactInfoTitle')}>
          <h2 className="text-[16px] font-semibold">{t('contactInfoTitle')}</h2>

          <ul className="space-y-5">
            <li className="flex items-start gap-4">
              <span className="feature-icon shrink-0" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-7.5 8-13a8 8 0 1 0-16 0c0 5.5 8 13 8 13z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[14px] text-muted">{t('contactAddressLbl')}</p>
                <p className="text-[16px] font-medium">{t('contactAddressVal')}</p>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <span className="feature-icon shrink-0" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .6 2.9a2 2 0 0 1-.5 2.1L7.9 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.6a2 2 0 0 1 1.8 2z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[14px] text-muted">{t('contactPhoneLbl')}</p>
                <a href="tel:+201000000000" dir="ltr" className="text-[16px] font-medium hover:text-brand transition">
                  {t('contactPhoneVal')}
                </a>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <span className="feature-icon shrink-0" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[14px] text-muted">{t('contactEmailLbl')}</p>
                <a href={`mailto:${t('contactEmailVal')}`} className="text-[16px] font-medium hover:text-brand transition break-words">
                  {t('contactEmailVal')}
                </a>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <span className="feature-icon shrink-0" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[14px] text-muted">{t('contactHoursLbl')}</p>
                <p className="text-[16px] font-medium">{t('contactHoursVal')}</p>
              </div>
            </li>
          </ul>

          <hr className="border-line" />

          <div className="space-y-3">
            <p className="text-[14px] text-muted"><span>{t('followUs')}</span> :</p>
            <div className="flex items-center gap-3">
              <a href="#" aria-label="Facebook" className="grid place-items-center w-10 h-10 rounded-full bg-[#1877F2] text-white transition hover:opacity-80">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H8v-2.9h2.4V9.8c0-2.4 1.4-3.7 3.6-3.7 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.5.7-1.5 1.5v1.8h2.6l-.4 2.9h-2.2v7A10 10 0 0 0 22 12z" />
                </svg>
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="grid place-items-center w-10 h-10 rounded-lg transition hover:opacity-80"
                style={{ background: 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)' }}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
                </svg>
              </a>
            </div>
          </div>
        </aside>

        <section className="panel-pad" aria-labelledby="contact-form-h">
          <h2 id="contact-form-h" className="panel-header mb-6">{t('contactFormTitle')}</h2>

          <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
            {errorMsg && (
              <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
            )}

            <label className="block">
              <span className="input-label">{t('fullName')}</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder={t('fullNamePh')}
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input ${formik.touched.name && formik.errors.name ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.name && formik.errors.name)}
              />
              {formik.touched.name && formik.errors.name && (
                <p role="alert" className="err-text">{formik.errors.name}</p>
              )}
            </label>

            <label className="block">
              <span className="input-label">{t('emailReq')}</span>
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

            <label className="block">
              <span className="input-label">{t('contactSubject')}</span>
              <input
                type="text"
                name="subject"
                placeholder={t('contactSubjectPh')}
                value={formik.values.subject}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input ${formik.touched.subject && formik.errors.subject ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.subject && formik.errors.subject)}
              />
              {formik.touched.subject && formik.errors.subject && (
                <p role="alert" className="err-text">{formik.errors.subject}</p>
              )}
            </label>

            <label className="block">
              <span className="input-label">{t('contactMessage')}</span>
              <textarea
                name="message"
                rows={6}
                placeholder={t('contactMessagePh')}
                value={formik.values.message}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`input min-h-[160px] resize-y ${formik.touched.message && formik.errors.message ? 'input-error' : ''}`}
                aria-invalid={!!(formik.touched.message && formik.errors.message)}
              />
              {formik.touched.message && formik.errors.message && (
                <p role="alert" className="err-text">{formik.errors.message}</p>
              )}
            </label>

            <button
              type="submit"
              className="btn-primary btn-md"
              disabled={formik.isSubmitting}
              aria-busy={formik.isSubmitting}
            >
              {formik.isSubmitting && <Spinner />}
              <span>{formik.isSubmitting ? t('loading') : t('contactSend')}</span>
            </button>

            {sent && (
              <p role="status" aria-live="polite" className="text-emerald-600 font-medium">
                {t('contactSent')}
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  )
}
