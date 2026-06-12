'use client'

import { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import AccountShell from '@/app/_components/AccountShell'
import TwoFactorSection from './_sections/TwoFactorSection'
import KycSection from './_sections/KycSection'
import DevicesSection from './_sections/DevicesSection'
import ConsentsSection from './_sections/ConsentsSection'
import DataExportSection from './_sections/DataExportSection'
import EraseSection from './_sections/EraseSection'

export default function SettingsPage() {
  const { t } = useTranslation()
  const { user } = useContext(UserContext)
  // Backend may surface 2FA status via user/profile/details. For now we
  // pessimistically default to false and let TwoFactorSection's UX speak.
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(
    // best-effort read of a likely future field; not required
    (user as unknown as { two_factor_enabled?: boolean })?.two_factor_enabled ?? false,
  )

  useEffect(() => {
    const flag = (user as unknown as { two_factor_enabled?: boolean })?.two_factor_enabled
    if (typeof flag === 'boolean') setTwoFactorEnabled(flag)
  }, [user])

  return (
    <AccountShell>
      <div className="space-y-6">
        <header className="account-card p-6">
          <h1 className="text-xl font-semibold">{t('set_title')}</h1>
        </header>

        <TwoFactorSection enabled={twoFactorEnabled} onChange={setTwoFactorEnabled} />
        <KycSection />
        <DevicesSection />

        <section className="p-5 rounded-xl ring-1 ring-gray-200 dark:ring-gray-700">
          <h2 className="text-lg font-semibold mb-2">{t('set_sectionSavedSearches')}</h2>
          <Link href="/AddPost/SavedSearches" className="btn-outline btn-sm">
            {t('ss_title')}
          </Link>
        </section>

        <ConsentsSection />
        <DataExportSection />

        <div className="pt-2">
          <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400 mb-2 uppercase tracking-wide">
            {t('set_dangerZone')}
          </h2>
          <EraseSection />
        </div>
      </div>
    </AccountShell>
  )
}
