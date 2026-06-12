'use client'

import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePostAd } from '@/app/Context/PostAdContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { categoriesService } from '@/services/categories.service'
import type { CategoryAttribute } from '@/types/category'

interface AdDetailsValues {
  price: string
  currency: string
  description: string
  condition: string
}

const CURRENCY_OPTS = ['EGP', 'USD', 'SAR', 'AED'] as const
const CONDITION_OPTS = ['new', 'used', 'refurbished'] as const

const MAX_FILE_SIZE = 5 * 1024 * 1024 // backend enforces 5MB per image
const MAX_IMAGES = 10

interface PreviewImage {
  id: string
  file: File
  url: string
}

export default function AdDetails() {
  const { t } = useTranslation()
  const router = useRouter()
  const { postAdData, updatePostAdData, setAttributeValue, images, setImages } = usePostAd()

  const [previews, setPreviews] = useState<PreviewImage[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)
  const [attrs, setAttrs] = useState<CategoryAttribute[]>([])
  const [attrsLoading, setAttrsLoading] = useState(false)

  useEffect(() => {
    if (!postAdData.categoryId) {
      router.replace('/AddPost/PostAd/AdInfo')
    }
  }, [postAdData.categoryId, router])

  useEffect(() => {
    if (!postAdData.categoryId) return
    let cancelled = false
    setAttrsLoading(true)
    void (async () => {
      try {
        const res = await categoriesService.getAttributes(postAdData.categoryId!)
        if (cancelled) return
        if (res.success) {
          setAttrs(res.data?.attributes || [])
        }
      } catch {
        if (!cancelled) setAttrs([])
      } finally {
        if (!cancelled) setAttrsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [postAdData.categoryId])

  useEffect(() => {
    const next: PreviewImage[] = images.map((file, i) => ({
      id: `${file.name}-${file.size}-${i}`,
      file,
      url: URL.createObjectURL(file),
    }))
    setPreviews(next)
    return () => {
      next.forEach((p) => URL.revokeObjectURL(p.url))
    }
  }, [images])

  const schema = useMemo(
    () =>
      Yup.object({
        price: Yup.number()
          .typeError(t('errRequired'))
          .min(0, t('errRequired'))
          .required(t('errRequired')),
        currency: Yup.string().required(t('errRequired')),
        description: Yup.string().required(t('errRequired')),
        condition: Yup.string().required(t('errRequired')),
      }),
    [t],
  )

  const formik = useFormik<AdDetailsValues>({
    initialValues: {
      price: postAdData.price,
      currency: postAdData.currency || 'EGP',
      description: postAdData.description,
      condition: postAdData.condition,
    },
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit(values) {
      if (images.length === 0) {
        setImageError(t('imagesRequired'))
        return
      }
      const missingRequired = attrs.find(
        (a) => a.required && (postAdData.attributes[a.id] === undefined || postAdData.attributes[a.id] === '' || postAdData.attributes[a.id] === null),
      )
      if (missingRequired) {
        setImageError(`${missingRequired.label}: ${t('errRequired')}`)
        return
      }
      setImageError(null)
      updatePostAdData(values)
      router.push('/AddPost/PostAd/UserInfo')
    },
  })

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const accepted: File[] = []
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setImageError(t('fileNotImage'))
        return
      }
      if (file.size > MAX_FILE_SIZE) {
        setImageError(t('fileTooLarge'))
        return
      }
      accepted.push(file)
    }
    if (images.length + accepted.length > MAX_IMAGES) {
      setImageError(t('tooManyImages', { max: MAX_IMAGES }))
      return
    }
    setImageError(null)
    setImages((prev) => [...prev, ...accepted])
  }

  function removeImage(id: string) {
    const target = previews.find((p) => p.id === id)
    if (!target) return
    setImages((prev) => prev.filter((f) => f !== target.file))
  }

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
      <label className="block">
        <span className="input-label">{t('priceLabel')}</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          name="price"
          value={formik.values.price}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('pricePh')}
          className={`input ${formik.touched.price && formik.errors.price ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.price && formik.errors.price)}
        />
        {formik.touched.price && formik.errors.price && (
          <p role="alert" className="err-text">{formik.errors.price}</p>
        )}
      </label>

      <label className="block">
        <span className="input-label">{t('currencyLabel')}</span>
        <select
          name="currency"
          value={formik.values.currency}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={`input-select ${formik.touched.currency && formik.errors.currency ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.currency && formik.errors.currency)}
        >
          {CURRENCY_OPTS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {formik.touched.currency && formik.errors.currency && (
          <p role="alert" className="err-text">{formik.errors.currency}</p>
        )}
      </label>

      <label className="block">
        <span className="input-label">{t('conditionLabel')}</span>
        <select
          name="condition"
          value={formik.values.condition}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={`input-select ${formik.touched.condition && formik.errors.condition ? 'input-error' : ''} ${!formik.values.condition ? 'text-muted' : ''}`}
          aria-invalid={!!(formik.touched.condition && formik.errors.condition)}
        >
          <option value="" disabled hidden>{t('selectOption')}</option>
          {CONDITION_OPTS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {formik.touched.condition && formik.errors.condition && (
          <p role="alert" className="err-text">{formik.errors.condition}</p>
        )}
      </label>

      <div>
        <label
          className={dragOver ? 'dropzone dropzone-over' : 'dropzone'}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={(e) => { e.preventDefault(); setDragOver(false) }}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
            aria-label={t('selectFile')}
          />

          <p className="text-[16px] font-semibold text-muted">{t('dropToUpload')}</p>

          {previews.length > 0 ? (
            <div className="flex flex-wrap gap-3 justify-center">
              {previews.map((img) => (
                <div key={img.id} className="thumb-tile">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.file.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeImage(img.id) }}
                    className="thumb-remove"
                    aria-label={t('removeImage')}
                  >
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m18 6-12 12M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="placeholder-thumb" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
          )}

          <div className="text-center">
            <p className="text-[16px] font-semibold text-muted">{t('selectFile')}</p>
            <p className="text-[14px] text-muted">{t('maxFileSize')}</p>
          </div>
        </label>
        {imageError && (
          <p role="alert" className="err-text">{imageError}</p>
        )}
      </div>

      <label className="block">
        <span className="input-label">{t('adDescriptionLabel')}</span>
        <textarea
          rows={4}
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('adDescriptionPh')}
          className={`input min-h-[128px] resize-y ${formik.touched.description && formik.errors.description ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.description && formik.errors.description)}
        />
        {formik.touched.description && formik.errors.description && (
          <p role="alert" className="err-text">{formik.errors.description}</p>
        )}
      </label>

      {attrs.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-[15px] font-semibold">{t('categorySpecificFields')}</h3>
          {attrsLoading && <p className="text-muted">{t('loading')}</p>}
          {attrs.map((attr) => {
            const value = postAdData.attributes[attr.id]
            const required = attr.required
            const label = `${attr.label}${required ? ' *' : ''}`
            if (attr.type === 'boolean') {
              return (
                <label key={attr.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value === true}
                    onChange={(e) => setAttributeValue(attr.id, e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className={value === true ? 'filter-check filter-check-on' : 'filter-check'} aria-hidden="true">
                    {value === true && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </span>
                  <span className="text-[14px]">{label}</span>
                </label>
              )
            }
            if (attr.type === 'select' && attr.options?.length) {
              return (
                <label key={attr.id} className="block">
                  <span className="input-label">{label}</span>
                  <select
                    value={value === null || value === undefined ? '' : String(value)}
                    onChange={(e) => setAttributeValue(attr.id, e.target.value)}
                    className="input-select"
                  >
                    <option value="" disabled hidden>{t('selectOption')}</option>
                    {attr.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
              )
            }
            const inputType = attr.type === 'number' ? 'number' : attr.type === 'date' ? 'date' : 'text'
            return (
              <label key={attr.id} className="block">
                <span className="input-label">{label}</span>
                <input
                  type={inputType}
                  value={value === null || value === undefined ? '' : String(value)}
                  onChange={(e) => {
                    const raw = e.target.value
                    if (attr.type === 'number') {
                      setAttributeValue(attr.id, raw === '' ? null : Number(raw))
                    } else {
                      setAttributeValue(attr.id, raw)
                    }
                  }}
                  className="input"
                  required={required}
                />
              </label>
            )
          })}
        </section>
      )}

      <div className="flex flex-wrap gap-4 pt-2">
        <button
          type="button"
          onClick={() => router.push('/AddPost/PostAd/AdInfo')}
          className="btn-outline btn-md"
        >
          {t('previous')}
        </button>
        <button type="submit" className="btn-primary btn-md">
          {t('nextStep')}
        </button>
      </div>
    </form>
  )
}
