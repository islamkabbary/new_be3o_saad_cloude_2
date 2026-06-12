'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import AdMap from '@/app/_components/AdMap'
import { categoriesService } from '@/services/categories.service'
import type { Category } from '@/types/category'

export default function AdMapPage() {
  const { t } = useTranslation()
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      try {
        const res = await categoriesService.list({ per_page: 50 })
        if (!canceled) setCategories(res.data ?? [])
      } catch {
        // swallow
      }
    })()
    return () => {
      canceled = true
    }
  }, [])

  return (
    <main className="container-x py-8">
      <h1 className="text-2xl font-semibold mb-4">{t('home')}</h1>

      <div className="mb-4 flex items-center gap-2">
        <label className="text-sm">{t('allCategories')}:</label>
        <select
          value={categoryId ?? ''}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
          className="input-search max-w-[240px]"
        >
          <option value="">—</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <AdMap categoryId={categoryId} />
    </main>
  )
}
