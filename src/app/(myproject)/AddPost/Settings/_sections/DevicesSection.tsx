'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { deviceService } from '@/services/device.service'
import { extractApiError } from '@/lib/handleApiError'
import type { UserDevice, DevicePlatform } from '@/types/device'

const PLATFORM_ICON: Record<DevicePlatform, string> = {
  web: 'fa-solid fa-globe',
  ios: 'fa-brands fa-apple',
  android: 'fa-brands fa-android',
}

export default function DevicesSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [devices, setDevices] = useState<UserDevice[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<number | null>(null)

  useEffect(() => {
    let canceled = false
    ;(async () => {
      setLoading(true)
      try {
        const res = await deviceService.list()
        if (!canceled) setDevices(res.data.devices ?? [])
      } catch (err) {
        if (!canceled) toast.error(extractApiError(err).message)
      } finally {
        if (!canceled) setLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [toast])

  const platformLabel: Record<DevicePlatform, string> = {
    web: t('dev_platformWeb'),
    ios: t('dev_platformIos'),
    android: t('dev_platformAndroid'),
  }

  const handleSignOut = async (id: number) => {
    if (!window.confirm(t('dev_signOutConfirm'))) return
    setBusy(id)
    try {
      await deviceService.destroy(id)
      setDevices((prev) => prev.filter((d) => d.id !== id))
      toast.success(t('dev_signOutDone'))
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
      <h2 className="text-lg font-semibold mb-2">{t('dev_title')}</h2>
      <p className="text-sm text-muted mb-4">{t('dev_intro')}</p>

      {loading && <p className="text-muted">...</p>}
      {!loading && devices.length === 0 && <p className="text-muted">{t('dev_empty')}</p>}

      <ul className="space-y-2">
        {devices.map((d) => (
          <li key={d.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/40">
            <span className="w-9 h-9 rounded-full grid place-items-center bg-blue-100 dark:bg-blue-950/40 text-blue-600">
              <i className={PLATFORM_ICON[d.platform]} aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">
                {platformLabel[d.platform]}
                {d.is_current && (
                  <span className="ms-2 text-[10px] uppercase font-bold text-emerald-600">{t('dev_current')}</span>
                )}
              </p>
              {d.last_active_at && (
                <p className="text-xs text-muted">
                  {t('dev_lastActive').replace('{date}', new Date(d.last_active_at).toLocaleString())}
                </p>
              )}
            </div>
            {!d.is_current && (
              <button
                type="button"
                onClick={() => handleSignOut(d.id)}
                disabled={busy === d.id}
                className="btn-outline btn-sm text-rose-600"
              >
                {t('dev_signOut')}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
