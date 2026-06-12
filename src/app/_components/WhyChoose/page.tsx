'use client'

import Image from 'next/image'
import { useTranslation } from '@/app/Context/I18nContext'

const ICON_PROPS = {
  width: 36,
  height: 36,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function SecurityIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M12 2 4 6v6c0 5 3.4 9.7 8 10 4.6-.3 8-5 8-10V6l-8-4z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function PriceIcon() {
  return (
    <svg {...ICON_PROPS}>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.5 6 4.5 0 1.5-1.4 2.3-3 2.3-1.3 0-2.4-.6-3-1.7M12 6v2M12 16v2" />
    </svg>
  )
}

function EasyIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M9 11V5a2 2 0 1 1 4 0v6" />
      <path d="M13 9V4a2 2 0 1 1 4 0v9" />
      <path d="M17 10a2 2 0 1 1 4 0v5a7 7 0 0 1-7 7H10a6 6 0 0 1-5-3l-3-5a2 2 0 0 1 3-2.5l2 2" />
      <path d="M9 11a2 2 0 1 0-4 0v3" />
    </svg>
  )
}

const FEATURES: Array<{ key: 'security' | 'price' | 'easy'; Icon: () => React.JSX.Element }> = [
  { key: 'security', Icon: SecurityIcon },
  { key: 'price',    Icon: PriceIcon },
  { key: 'easy',     Icon: EasyIcon },
]

export default function WhyChoose() {
  const { t } = useTranslation()

  return (
    <section id="why-be3o" className="grid lg:grid-cols-2 gap-10 items-center scroll-mt-24 container-x py-14">
      <div className="relative">
        <div className="bg-grey2/50 h-[340px] sm:h-[419px] w-full max-w-[607px] rounded-tr-[150px]" aria-hidden="true" />
        <Image
          src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80"
          alt={t('whyAlt')}
          width={1200}
          height={800}
          loading="lazy"
          className="absolute top-20 left-10 sm:left-20 w-[80%] max-w-[597px] h-[260px] sm:h-[397px] object-cover rounded-tr-[150px] shadow-card"
        />
      </div>

      <div className="px-6 lg:pe-20 lg:ps-0">
        <h2 className="text-[22px] sm:text-[30px] font-semibold mb-8 inline-block">
          <span>{t('whyLead')}</span>
          <span className="brand-underline">
            Be3o
            <svg aria-hidden="true" className="scribble" viewBox="0 0 162 20" fill="none">
              <path
                d="M2 14 C 30 4, 60 22, 90 8 S 150 14, 160 6"
                stroke="#09537C"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </h2>

        <ul className="space-y-7">
          {FEATURES.map((f) => (
            <li key={f.key} className="flex items-center gap-6">
              <span className="feature-icon" aria-hidden="true"><f.Icon /></span>
              <div>
                <p className="text-[14px] sm:text-[15px] font-medium">{t(`${f.key}Title`)}</p>
                <p className="text-[14px] sm:text-[15px] text-ink/90">{t(`${f.key}Body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
