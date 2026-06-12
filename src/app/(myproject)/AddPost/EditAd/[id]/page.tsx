'use client'

import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import { adsService } from '@/services/ads.service'
import { categoriesService } from '@/services/categories.service'
import { extractApiError } from '@/lib/handleApiError'
import type { Ad, AdCondition, Currency } from '@/types/ad'
import type { CategoryAttribute, Category } from '@/types/category'

type AttributeValue = string | number | boolean | null

interface FlatCategory {
  id: number
  label: string
}

function flattenTree(nodes: Category[], prefix = ''): FlatCategory[] {
  const out: FlatCategory[] = []
  for (const node of nodes) {
    const label = prefix ? `${prefix} › ${node.name}` : node.name
    out.push({ id: node.id, label })
    if (node.children?.length) out.push(...flattenTree(node.children, label))
  }
  return out
}

const CURRENCY_OPTS: Currency[] = ['EGP', 'USD', 'SAR', 'AED']
const CONDITION_OPTS: AdCondition[] = ['new', 'used', 'refurbished']
const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_IMAGES = 10

interface FormValues {
  title: string
  categoryId: string
  price: string
  currency: Currency
  condition: AdCondition | ''
  description: string
  governorate: string
  city: string
}

interface AttributeValueObj {
  id: number
  value?: AttributeValue
}

type AttributeWithValue = AttributeValueObj | { id: number; key?: string; label?: string; value: AttributeValue }

function Spinner() {
  return (
    <svg aria-hidden="true" className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  )
}

export default function EditAd() {
  const { t } = useTranslation()
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const adId = Number(params?.id)

  const [ad, setAd] = useState<Ad | null>(null)
  const [tree, setTree] = useState<Category[]>([])
  const [attrs, setAttrs] = useState<CategoryAttribute[]>([])
  const [attrValues, setAttrValues] = useState<Record<number, AttributeValue>>({})
  const [newImages, setNewImages] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!adId) return
    let cancelled = false
    setLoading(true)
    void (async () => {
      try {
        const [adRes, treeRes] = await Promise.all([
          adsService.show(adId),
          categoriesService.getTree(),
        ])
        if (cancelled) return
        if (adRes.success && adRes.data) {
          setAd(adRes.data)
          const initialAttrs: Record<number, AttributeValue> = {}
          ;(adRes.data.attributes as AttributeWithValue[] | undefined)?.forEach((a) => {
            if (a && typeof a === 'object' && 'id' in a) {
              initialAttrs[a.id] = (a as { value?: AttributeValue }).value ?? null
            }
          })
          setAttrValues(initialAttrs)
        } else {
          setErrorMsg(adRes.message || t('adNotFound'))
        }
        if (treeRes.success) setTree(treeRes.data?.tree || [])
      } catch (err) {
        if (!cancelled) {
          const apiErr = extractApiError(err, t('errLoadAd'))
          setErrorMsg(apiErr.status === 404 ? t('adNotFound') : apiErr.message)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [adId, t])

  const flat = useMemo(() => flattenTree(tree), [tree])

  const schema = Yup.object({
    title: Yup.string().required(t('errRequired')),
    categoryId: Yup.string().required(t('errRequired')),
    price: Yup.number().typeError(t('errRequired')).min(0).required(t('errRequired')),
    currency: Yup.string().required(t('errRequired')),
    condition: Yup.string().required(t('errRequired')),
    description: Yup.string().required(t('errRequired')),
    governorate: Yup.string().required(t('errRequired')),
    city: Yup.string().required(t('errRequired')),
  })

  const formik = useFormik<FormValues>({
    initialValues: {
      title: ad?.title || '',
      categoryId: ad?.category?.id ? String(ad.category.id) : '',
      price: ad?.price !== null && ad?.price !== undefined ? String(ad.price) : '',
      currency: (ad?.currency || 'EGP') as Currency,
      condition: (ad?.condition || '') as AdCondition | '',
      description: ad?.description || '',
      governorate: ad?.location?.governorate || '',
      city: ad?.city || ad?.location?.city || '',
    },
    validationSchema: schema,
    enableReinitialize: true,
    async onSubmit(values) {
      setSaved(false)
      setErrorMsg(null)
      setFieldErrors({})

      const attributesPayload = Object.entries(attrValues)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([id, value]) => ({ id: Number(id), value }))

      try {
        const res = await adsService.update(adId, {
          category_id: Number(values.categoryId),
          title: values.title,
          description: values.description,
          price: Number(values.price),
          currency: values.currency,
          condition: values.condition as AdCondition,
          location: { governorate: values.governorate, city: values.city },
          images: newImages.length > 0 ? newImages : undefined,
          attributes: attributesPayload,
        })
        if (res.success) {
          setSaved(true)
          setNewImages([])
          if (res.data) setAd(res.data)
          setTimeout(() => router.push('/AddPost/MyAds'), 1200)
        } else {
          setErrorMsg(res.message || t('errRequired'))
        }
      } catch (err) {
        const apiErr = extractApiError(err, t('errRequired'))
        setErrorMsg(apiErr.message)
        if (Object.keys(apiErr.fieldErrors).length) setFieldErrors(apiErr.fieldErrors)
      }
    },
  })

  // Load attributes when category changes
  useEffect(() => {
    const id = Number(formik.values.categoryId)
    if (!id) {
      setAttrs([])
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const res = await categoriesService.getAttributes(id)
        if (!cancelled && res.success) setAttrs(res.data?.attributes || [])
      } catch {
        if (!cancelled) setAttrs([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [formik.values.categoryId])

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const accepted: File[] = []
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg(t('fileNotImage'))
        return
      }
      if (file.size > MAX_FILE_SIZE) {
        setErrorMsg(t('fileTooLarge'))
        return
      }
      accepted.push(file)
    }
    if (newImages.length + accepted.length > MAX_IMAGES) {
      setErrorMsg(t('tooManyImages', { max: MAX_IMAGES }))
      return
    }
    setNewImages((prev) => [...prev, ...accepted])
  }

  if (loading) {
    return (
      <AccountShell>
        <section className="panel-pad text-center text-muted py-12">{t('loading')}</section>
      </AccountShell>
    )
  }

  if (!ad) {
    return (
      <AccountShell>
        <section className="panel-pad text-center py-12">
          <p role="alert" className="err-text">{errorMsg || t('adNotFound')}</p>
        </section>
      </AccountShell>
    )
  }

  return (
    <AccountShell>
      <section className="panel-pad" aria-labelledby="edit-ad-h">
        <h1 id="edit-ad-h" className="panel-header mb-6">{t('editAd')}</h1>

        <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
          <label className="block">
            <span className="input-label">{t('adTitleLabel')}</span>
            <input
              type="text"
              name="title"
              value={formik.values.title}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`input ${formik.touched.title && formik.errors.title ? 'input-error' : ''}`}
            />
            {formik.touched.title && formik.errors.title && (
              <p role="alert" className="err-text">{formik.errors.title}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label">{t('categoryReq')}</span>
            <select
              name="categoryId"
              value={formik.values.categoryId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`input-select ${formik.touched.categoryId && formik.errors.categoryId ? 'input-error' : ''}`}
            >
              <option value="" disabled hidden>{t('selectCategory')}</option>
              {flat.map((c) => (
                <option key={c.id} value={String(c.id)}>{c.label}</option>
              ))}
            </select>
            {formik.touched.categoryId && formik.errors.categoryId && (
              <p role="alert" className="err-text">{formik.errors.categoryId}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label">{t('priceLabel')}</span>
            <input
              type="number"
              min={0}
              name="price"
              value={formik.values.price}
              onChange={formik.handleChange}
              className={`input ${formik.touched.price && formik.errors.price ? 'input-error' : ''}`}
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
              className="input-select"
            >
              {CURRENCY_OPTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="input-label">{t('conditionLabel')}</span>
            <select
              name="condition"
              value={formik.values.condition}
              onChange={formik.handleChange}
              className="input-select"
            >
              <option value="" disabled hidden>{t('selectOption')}</option>
              {CONDITION_OPTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {formik.touched.condition && formik.errors.condition && (
              <p role="alert" className="err-text">{formik.errors.condition}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label">{t('governorate')}</span>
            <input
              type="text"
              name="governorate"
              value={formik.values.governorate}
              onChange={formik.handleChange}
              className={`input ${formik.touched.governorate && formik.errors.governorate ? 'input-error' : ''}`}
            />
            {formik.touched.governorate && formik.errors.governorate && (
              <p role="alert" className="err-text">{formik.errors.governorate}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label">{t('cityLabel')}</span>
            <input
              type="text"
              name="city"
              value={formik.values.city}
              onChange={formik.handleChange}
              className={`input ${formik.touched.city && formik.errors.city ? 'input-error' : ''}`}
            />
            {formik.touched.city && formik.errors.city && (
              <p role="alert" className="err-text">{formik.errors.city}</p>
            )}
          </label>

          <label className="block">
            <span className="input-label">{t('adDescriptionLabel')}</span>
            <textarea
              rows={4}
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              className={`input min-h-[128px] resize-y ${formik.touched.description && formik.errors.description ? 'input-error' : ''}`}
            />
            {formik.touched.description && formik.errors.description && (
              <p role="alert" className="err-text">{formik.errors.description}</p>
            )}
          </label>

          {attrs.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-[15px] font-semibold">{t('categorySpecificFields')}</h3>
              {attrs.map((attr) => {
                const value = attrValues[attr.id]
                if (attr.type === 'boolean') {
                  return (
                    <label key={attr.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={value === true}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.checked }))}
                        className="peer sr-only"
                      />
                      <span className={value === true ? 'filter-check filter-check-on' : 'filter-check'} aria-hidden="true">
                        {value === true && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </span>
                      <span className="text-[14px]">{attr.label}{attr.required ? ' *' : ''}</span>
                    </label>
                  )
                }
                if (attr.type === 'select' && attr.options?.length) {
                  return (
                    <label key={attr.id} className="block">
                      <span className="input-label">{attr.label}{attr.required ? ' *' : ''}</span>
                      <select
                        value={value === null || value === undefined ? '' : String(value)}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.value }))}
                        className="input-select"
                      >
                        <option value="" disabled hidden>{t('selectOption')}</option>
                        {attr.options.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                  )
                }
                const inputType = attr.type === 'number' ? 'number' : attr.type === 'date' ? 'date' : 'text'
                return (
                  <label key={attr.id} className="block">
                    <span className="input-label">{attr.label}{attr.required ? ' *' : ''}</span>
                    <input
                      type={inputType}
                      value={value === null || value === undefined ? '' : String(value)}
                      onChange={(e) => {
                        const raw = e.target.value
                        if (attr.type === 'number') {
                          setAttrValues((p) => ({ ...p, [attr.id]: raw === '' ? null : Number(raw) }))
                        } else {
                          setAttrValues((p) => ({ ...p, [attr.id]: raw }))
                        }
                      }}
                      className="input"
                    />
                  </label>
                )
              })}
            </section>
          )}

          {ad.images?.length > 0 && (
            <section>
              <p className="input-label mb-2">{t('imagesRequired').replace(/Please add at least one image|الرجاء.*/i, '').trim() || 'Current images'}</p>
              <div className="flex flex-wrap gap-3">
                {ad.images.map((img) => (
                  <div key={img.id} className="thumb-tile">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </section>
          )}

          <div>
            <p className="input-label mb-2">{t('selectFile')}</p>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="text-sm"
            />
            {newImages.length > 0 && (
              <p className="text-[13px] text-muted mt-2">{newImages.length} image(s) selected</p>
            )}
          </div>

          {errorMsg && (
            <p role="alert" aria-live="polite" className="err-text">{errorMsg}</p>
          )}

          {Object.entries(fieldErrors).map(([k, v]) => (
            <p key={k} role="alert" className="err-text">
              <strong>{k}:</strong> {v}
            </p>
          ))}

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => router.push('/AddPost/MyAds')}
              className="btn-outline btn-md"
              disabled={formik.isSubmitting}
            >
              {t('back')}
            </button>
            <button
              type="submit"
              className="btn-primary btn-md"
              disabled={formik.isSubmitting}
              aria-busy={formik.isSubmitting}
            >
              {formik.isSubmitting && <Spinner />}
              <span>{formik.isSubmitting ? t('loading') : t('updateProfile')}</span>
            </button>
          </div>

          {saved && (
            <p role="status" aria-live="polite" className="text-emerald-600 font-medium">
              {t('profileSaved')}
            </p>
          )}
        </form>
      </section>
    </AccountShell>
  )
}
