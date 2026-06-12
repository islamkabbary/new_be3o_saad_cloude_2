'use client'

import Image from 'next/image'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useEffect, useRef, useState } from 'react'
import { useUser } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import { userService } from '@/services/user.service'
import { extractApiError } from '@/lib/handleApiError'

interface ProfileForm {
  firstName: string
  email: string
  phone: string
  about: string
}

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=500&q=80'

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

export default function EditProfile() {
  const { t } = useTranslation()
  const { user, setUser, refreshProfile } = useUser()

  const [avatarUrl, setAvatarUrl] = useState<string>(FALLBACK_AVATAR)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const schema = Yup.object({
    firstName: Yup.string().required(t('errRequired')),
    email: Yup.string().email(t('errEmail')).required(t('errRequired')),
    phone: Yup.string().notRequired(),
    about: Yup.string().notRequired(),
  })

  const formik = useFormik<ProfileForm>({
    initialValues: { firstName: '', email: '', phone: '', about: '' },
    validationSchema: schema,
    enableReinitialize: false,
    async onSubmit(values) {
      setSaved(false)
      setErrorMsg(null)
      try {
        const res = await userService.updateProfile({
          name: values.firstName,
          phone: values.phone,
          bio: values.about,
          image: pendingFile,
        })
        if (res.success && res.data) {
          setUser(res.data)
          setSaved(true)
          setPendingFile(null)
          if (res.data.image) setAvatarUrl(res.data.image)
          void refreshProfile()
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        const apiErr = extractApiError(err, t('errRequired'))
        const firstField = Object.values(apiErr.fieldErrors)[0]
        setErrorMsg(firstField || apiErr.message)
      }
    },
  })

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await userService.getProfile()
        if (cancelled || !res.success) return
        const data = res.data
        formik.setValues({
          firstName: data.name ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          about: '',
        })
        if (data.image) setAvatarUrl(data.image)
      } catch {
        if (!cancelled && user) {
          formik.setValues({
            firstName: user.name ?? '',
            email: user.email ?? '',
            phone: user.phone ?? '',
            about: '',
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function pickFile() {
    fileInputRef.current?.click()
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(t('imgTooLarge'))
      return
    }
    setPendingFile(file)
    const url = URL.createObjectURL(file)
    setAvatarUrl(url)
  }

  function removePhoto() {
    setPendingFile(null)
    setAvatarUrl(FALLBACK_AVATAR)
  }

  if (loading) {
    return (
      <AccountShell>
        <section className="panel-pad" aria-labelledby="profile-h">
          <h1 id="profile-h" className="panel-header mb-6">{t('myProfile')}</h1>
          <p className="text-muted">{t('loading')}</p>
        </section>
      </AccountShell>
    )
  }

  return (
    <AccountShell>
      <section className="panel-pad" aria-labelledby="profile-h">
        <h1 id="profile-h" className="panel-header mb-6">{t('myProfile')}</h1>

        <div className="profile-thumb mb-8">
          <Image
            src={avatarUrl}
            alt={user?.name ?? t('myProfile')}
            width={400}
            height={500}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
            unoptimized={avatarUrl.startsWith('blob:')}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            onChange={onFileChange}
            className="hidden"
          />
          <div className="overlay">
            <button type="button" onClick={pickFile} className="profile-thumb-btn" aria-label={t('uploadPhoto')}>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button type="button" onClick={removePhoto} className="profile-thumb-btn" aria-label={t('removePhoto')}>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
          {errorMsg && (
            <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
          )}

          <label className="block">
            <span className="input-label" id="lbl-first">{t('firstName')}</span>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`input pe-12 ${formik.touched.firstName && formik.errors.firstName ? 'input-error' : ''}`}
              aria-invalid={!!(formik.touched.firstName && formik.errors.firstName)}
              aria-describedby="err-first"
              aria-labelledby="lbl-first"
            />
            {formik.touched.firstName && formik.errors.firstName && (
              <p id="err-first" role="alert" className="err-text">{formik.errors.firstName}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label" id="lbl-email">{t('emailReq')}</span>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formik.values.email}
              disabled
              className="input pe-12 opacity-70 cursor-not-allowed"
              aria-labelledby="lbl-email"
            />
          </label>

          <label className="block">
            <span className="input-label" id="lbl-phone">{t('phone') || 'Phone'}</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="input pe-12"
              aria-labelledby="lbl-phone"
            />
          </label>

          <label className="block">
            <span className="input-label" id="lbl-about">{t('aboutYou')}</span>
            <textarea
              id="about"
              name="about"
              rows={4}
              placeholder={t('aboutYouPh')}
              value={formik.values.about}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="input resize-y min-h-[119px]"
              aria-labelledby="lbl-about"
            />
          </label>

          <button
            type="submit"
            className="btn-primary btn-md"
            disabled={formik.isSubmitting}
            aria-busy={formik.isSubmitting}
          >
            {formik.isSubmitting && <Spinner />}
            <span>{formik.isSubmitting ? t('loading') : t('updateProfile')}</span>
          </button>

          {saved && (
            <p role="status" aria-live="polite" className="text-sm text-emerald-600">{t('profileSaved')}</p>
          )}
        </form>
      </section>
    </AccountShell>
  )
}
