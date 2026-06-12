'use client'

import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePostAd } from '@/app/Context/PostAdContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { useUser } from '@/app/Context/UserContext'
import { adsService } from '@/services/ads.service'
import { userService } from '@/services/user.service'
import { extractApiError } from '@/lib/handleApiError'
import type { AdCondition, Currency } from '@/types/ad'

interface UserInfoValues {
  phone: string
  governorate: string
  city: string
  country: string
  agree: boolean
}

const COUNTRY_OPTS = [
  { value: 'Egypt', labelKey: 'countryEgypt' },
  { value: 'UAE', labelKey: 'countryUae' },
  { value: 'Saudi Arabia', labelKey: 'countryKsa' },
] as const

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

export default function UserInfo() {
  const { t } = useTranslation()
  const { postAdData, images, resetPostAdData } = usePostAd()
  const { user, refreshProfile } = useUser()
  const router = useRouter()

  const [published, setPublished] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!postAdData.categoryId) {
      router.replace('/AddPost/PostAd/AdInfo')
    } else if (!postAdData.condition || !postAdData.price) {
      router.replace('/AddPost/PostAd/AdDetails')
    }
  }, [postAdData, router])

  const schema = Yup.object({
    phone: Yup.string().trim().required(t('errRequired')),
    governorate: Yup.string().trim().required(t('errRequired')),
    city: Yup.string().trim().required(t('errRequired')),
    country: Yup.string().required(t('errRequired')),
    agree: Yup.boolean().oneOf([true], t('mustAgreeTerms')),
  })

  const formik = useFormik<UserInfoValues>({
    initialValues: {
      phone: postAdData.phone || user?.phone || '',
      governorate: postAdData.governorate,
      city: postAdData.city,
      country: postAdData.country || 'Egypt',
      agree: false,
    },
    validationSchema: schema,
    enableReinitialize: true,
    async onSubmit(values) {
      setErrorMsg(null)
      setFieldErrors({})

      if (!postAdData.categoryId) {
        setErrorMsg(t('errRequired'))
        router.replace('/AddPost/PostAd/AdInfo')
        return
      }

      // Persist phone on the user profile if it changed/added.
      if (values.phone && values.phone !== user?.phone) {
        try {
          await userService.updateProfile({ phone: values.phone })
          void refreshProfile()
        } catch {
          // Non-blocking: ad publish should still proceed.
        }
      }

      const attributes = Object.entries(postAdData.attributes)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([id, value]) => ({ id: Number(id), value }))

      try {
        const res = await adsService.create({
          category_id: postAdData.categoryId,
          title: postAdData.title,
          description: postAdData.description,
          price: postAdData.price ? Number(postAdData.price) : null,
          currency: (postAdData.currency || 'EGP') as Currency,
          condition: (postAdData.condition || undefined) as AdCondition | undefined,
          location: {
            governorate: values.governorate,
            city: values.city,
          },
          images,
          attributes,
        })

        if (res.success) {
          setPublished(true)
          resetPostAdData()
          setTimeout(() => router.push('/AddPost/MyAds'), 1200)
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        const apiErr = extractApiError(err, t('errRequired'))
        setErrorMsg(apiErr.message)
        if (Object.keys(apiErr.fieldErrors).length) {
          setFieldErrors(apiErr.fieldErrors)
        }
      }
    },
  })

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
      <label className="block">
        <span className="input-label">{t('mobileLabel')}</span>
        <input
          type="tel"
          autoComplete="tel"
          name="phone"
          value={formik.values.phone}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('mobilePh')}
          className={`input ${formik.touched.phone && formik.errors.phone ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.phone && formik.errors.phone)}
        />
        {formik.touched.phone && formik.errors.phone && (
          <p role="alert" className="err-text">{formik.errors.phone}</p>
        )}
        {fieldErrors.phone && <p role="alert" className="err-text">{fieldErrors.phone}</p>}
      </label>

      <label className="block">
        <span className="input-label">{t('countryLabel')}</span>
        <select
          name="country"
          value={formik.values.country}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={`input-select ${formik.touched.country && formik.errors.country ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.country && formik.errors.country)}
        >
          {COUNTRY_OPTS.map((opt) => (
            <option key={opt.value} value={opt.value}>{t(opt.labelKey)}</option>
          ))}
        </select>
        {formik.touched.country && formik.errors.country && (
          <p role="alert" className="err-text">{formik.errors.country}</p>
        )}
      </label>

      <label className="block">
        <span className="input-label">{t('governorate')}</span>
        <input
          type="text"
          name="governorate"
          autoComplete="address-level1"
          value={formik.values.governorate}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('governoratePh')}
          className={`input ${formik.touched.governorate && formik.errors.governorate ? 'input-error' : ''}`}
        />
        {formik.touched.governorate && formik.errors.governorate && (
          <p role="alert" className="err-text">{formik.errors.governorate}</p>
        )}
        {fieldErrors['location.governorate'] && (
          <p role="alert" className="err-text">{fieldErrors['location.governorate']}</p>
        )}
      </label>

      <label className="block">
        <span className="input-label">{t('cityLabel')}</span>
        <input
          type="text"
          name="city"
          autoComplete="address-level2"
          value={formik.values.city}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('cityPh')}
          className={`input ${formik.touched.city && formik.errors.city ? 'input-error' : ''}`}
        />
        {formik.touched.city && formik.errors.city && (
          <p role="alert" className="err-text">{formik.errors.city}</p>
        )}
        {fieldErrors['location.city'] && (
          <p role="alert" className="err-text">{fieldErrors['location.city']}</p>
        )}
      </label>

      <div>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="agree"
            checked={formik.values.agree}
            onChange={formik.handleChange}
            className="peer sr-only"
          />
          <span
            className={formik.values.agree ? 'filter-check filter-check-on' : 'filter-check'}
            aria-hidden="true"
          >
            {formik.values.agree && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            )}
          </span>
          <span className="text-[14px]">{t('agreeTerms')}</span>
        </label>
        {formik.touched.agree && formik.errors.agree && (
          <p role="alert" className="err-text">{formik.errors.agree}</p>
        )}
      </div>

      {errorMsg && (
        <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
      )}

      {Object.entries(fieldErrors)
        .filter(([k]) => !['phone', 'location.governorate', 'location.city'].includes(k))
        .map(([k, v]) => (
          <p key={k} role="alert" className="err-text">
            <strong>{k}:</strong> {v}
          </p>
        ))}

      <div className="flex flex-wrap gap-4 pt-2">
        <button
          type="button"
          onClick={() => router.push('/AddPost/PostAd/AdDetails')}
          className="btn-outline btn-md"
          disabled={formik.isSubmitting || published}
        >
          {t('previous')}
        </button>
        <button
          type="submit"
          className="btn-primary btn-md"
          disabled={formik.isSubmitting || published}
          aria-busy={formik.isSubmitting}
        >
          {formik.isSubmitting && <Spinner />}
          <span>{formik.isSubmitting ? t('loading') : t('publish')}</span>
        </button>
      </div>

      {published && (
        <p role="status" aria-live="polite" className="text-emerald-600 font-medium">
          {t('adPublished')}
        </p>
      )}
    </form>
  )
}
