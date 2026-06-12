'use client'

import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePostAd } from '@/app/Context/PostAdContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { categoriesService } from '@/services/categories.service'
import type { Category } from '@/types/category'

interface AdInfoValues {
  title: string
  categoryId: string
}

interface FlatCategory {
  id: number
  label: string
}

function flattenTree(nodes: Category[], depth = 0, prefix = ''): FlatCategory[] {
  const out: FlatCategory[] = []
  for (const node of nodes) {
    const label = prefix ? `${prefix} › ${node.name}` : node.name
    out.push({ id: node.id, label })
    if (node.children?.length) {
      out.push(...flattenTree(node.children, depth + 1, label))
    }
  }
  return out
}

export default function AdInfo() {
  const { t } = useTranslation()
  const { postAdData, updatePostAdData } = usePostAd()
  const router = useRouter()

  const [tree, setTree] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void (async () => {
      try {
        const res = await categoriesService.getTree()
        if (cancelled) return
        if (res.success) {
          setTree(res.data?.tree || [])
        } else {
          setLoadError(res.message || t('errRequired'))
        }
      } catch {
        if (!cancelled) setLoadError(t('errRequired'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [t])

  const flat = useMemo(() => flattenTree(tree), [tree])

  const schema = Yup.object({
    title: Yup.string().required(t('errRequired')),
    categoryId: Yup.string().required(t('errRequired')),
  })

  const formik = useFormik<AdInfoValues>({
    initialValues: {
      title: postAdData.title,
      categoryId: postAdData.categoryId ? String(postAdData.categoryId) : '',
    },
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit(values) {
      const id = Number(values.categoryId)
      const picked = flat.find((c) => c.id === id)
      updatePostAdData({
        title: values.title,
        categoryId: id,
        category: picked?.label || '',
        // Reset attributes when category changes
        attributes: id === postAdData.categoryId ? postAdData.attributes : {},
      })
      router.push('/AddPost/PostAd/AdDetails')
    },
  })

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6" noValidate>
      <label className="block">
        <span className="input-label">{t('adTitleLabel')}</span>
        <input
          type="text"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={t('adTitlePh')}
          className={`input ${formik.touched.title && formik.errors.title ? 'input-error' : ''}`}
          aria-invalid={!!(formik.touched.title && formik.errors.title)}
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
          disabled={loading || !!loadError}
          className={`input-select ${formik.touched.categoryId && formik.errors.categoryId ? 'input-error' : ''} ${!formik.values.categoryId ? 'text-muted' : ''}`}
          aria-invalid={!!(formik.touched.categoryId && formik.errors.categoryId)}
        >
          <option value="" disabled hidden>
            {loading ? t('loading') : t('selectCategory')}
          </option>
          {flat.map((c) => (
            <option key={c.id} value={String(c.id)}>{c.label}</option>
          ))}
        </select>
        {loadError && (
          <p role="alert" className="err-text">{loadError}</p>
        )}
        {formik.touched.categoryId && formik.errors.categoryId && (
          <p role="alert" className="err-text">{formik.errors.categoryId}</p>
        )}
      </label>

      <div className="pt-2">
        <button type="submit" className="btn-primary btn-md" disabled={loading}>
          {t('nextStep')}
        </button>
      </div>
    </form>
  )
}
