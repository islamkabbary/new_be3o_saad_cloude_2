'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import AccountSidebar from '@/app/_components/AccountSidebar'
import { useTranslation } from '@/app/Context/I18nContext'

type Step = 1 | 2 | 3

const STEP_TO_PATH: Record<Step, string> = {
  1: '/AddPost/PostAd/AdInfo',
  2: '/AddPost/PostAd/AdDetails',
  3: '/AddPost/PostAd/UserInfo',
}

const STEP_LABEL_KEY: Record<Step, string> = {
  1: 'stepInfo',
  2: 'stepDetails',
  3: 'stepUser',
}

const SAFETY_KEYS = ['safety1', 'safety2', 'safety3', 'safety4'] as const

function pathToStep(pathname: string): Step {
  if (pathname.endsWith('/UserInfo')) return 3
  if (pathname.endsWith('/AdDetails')) return 2
  return 1
}

export default function PostAdShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const pathname = usePathname() ?? ''
  const currentStep = pathToStep(pathname)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[322px_minmax(0,1fr)] gap-6 items-start">
      <div className="space-y-6">
        <AccountSidebar />

        <aside className="card p-6 space-y-4" aria-label={t('safetyTitle')}>
          <p className="text-[15px] font-semibold">{t('safetyTitle')}</p>
          <ul className="safety-list">
            {SAFETY_KEYS.map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ul>
        </aside>
      </div>

      <section className="panel overflow-hidden" aria-labelledby="post-ad-h">
        <h1 id="post-ad-h" className="px-6 sm:px-10 pt-8 panel-header">
          {t('postAdTitle')}
        </h1>

        <div className="grid grid-cols-3 mt-6 border-b border-line" role="tablist" aria-label={t('postAdTitle')}>
          {([1, 2, 3] as const).map((n) => {
            const isActive = currentStep === n
            return (
              <Link
                key={n}
                href={STEP_TO_PATH[n]}
                className={isActive ? 'step-tab step-tab-active' : 'step-tab'}
                role="tab"
                aria-selected={isActive}
              >
                <span className={isActive ? 'step-circle step-circle-active' : 'step-circle'}>{n}</span>
                <span className="text-start">
                  <span className="block text-[15px] sm:text-[16px] font-medium">{t('step')}</span>
                  <span className="block text-[12px] sm:text-[13px]">{t(STEP_LABEL_KEY[n])}</span>
                </span>
              </Link>
            )
          })}
        </div>

        <div className="p-6 sm:p-10">{children}</div>
      </section>
    </div>
  )
}
