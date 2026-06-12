'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import AccountShell from '@/app/_components/AccountShell'
import { savedSearchService } from '@/services/savedSearch.service'
import { extractApiError } from '@/lib/handleApiError'
import type { SavedSearch } from '@/types/savedSearch'

function criteriaSummary(c: SavedSearch['criteria']): string {
  const parts: string[] = []
  if (c.search) parts.push(`"${c.search}"`)
  if (c.min_price !== undefined && c.min_price !== null) parts.push(`≥ ${c.min_price}`)
  if (c.max_price !== undefined && c.max_price !== null) parts.push(`≤ ${c.max_price}`)
  if (c.condition) parts.push(String(c.condition))
  if (c.city) parts.push(String(c.city))
  return parts.join(' · ')
}

function searchUrlFromCriteria(c: SavedSearch['criteria']): string {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(c)) {
    if (v === undefined || v === null || v === '') continue
    params.set(k, String(v))
  }
  const qs = params.toString()
  return qs ? `/Search?${qs}` : '/Search'
}

export default function SavedSearchesPage() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [items, setItems] = useState<SavedSearch[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await savedSearchService.list()
      setItems(res.data ?? [])
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('ss_delete') + '?')) return
    setBusy(id)
    try {
      await savedSearchService.destroy(id)
      setItems((prev) => prev.filter((s) => s.id !== id))
      toast.success(t('ss_deleted'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <AccountShell>
      <section className="account-card p-6">
        <h1 className="text-xl font-semibold mb-6">{t('ss_title')}</h1>

        {loading && <p className="text-muted">...</p>}
        {!loading && items.length === 0 && <p className="text-muted py-8 text-center">{t('ss_empty')}</p>}

        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s.id} className="p-4 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{s.name}</p>
                  <p className="text-sm text-muted truncate">{criteriaSummary(s.criteria) || '—'}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted">
                    {s.notify_email && (
                      <span className="inline-flex items-center gap-1">
                        <i className="fa-solid fa-envelope" />
                        {t('ss_notifyEmail')}
                      </span>
                    )}
                    {s.notify_push && (
                      <span className="inline-flex items-center gap-1">
                        <i className="fa-solid fa-bell" />
                        {t('ss_notifyPush')}
                      </span>
                    )}
                    {typeof s.new_matches_count === 'number' && s.new_matches_count > 0 && (
                      <span className="text-blue-600 font-medium">
                        {t('ss_newMatches').replace('{count}', String(s.new_matches_count))}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={searchUrlFromCriteria(s.criteria)}
                    className="btn-outline btn-sm"
                  >
                    {t('ss_run')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    disabled={busy === s.id}
                    className="btn-outline btn-sm text-rose-600"
                  >
                    {t('ss_delete')}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </AccountShell>
  )
}
