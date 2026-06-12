'use client'

import Image from 'next/image'
import Link from 'next/link'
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

function TrustIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M12 2 4 6v6c0 5 3.4 9.7 8 10 4.6-.3 8-5 8-10V6l-8-4z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function SimpleIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="m9 11 3 3 8-8" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  )
}

function CommunityIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

const STATS = [
  { valKey: 'statUsersVal',  lblKey: 'statUsersLbl' },
  { valKey: 'statAdsVal',    lblKey: 'statAdsLbl' },
  { valKey: 'statCitiesVal', lblKey: 'statCitiesLbl' },
  { valKey: 'statYearsVal',  lblKey: 'statYearsLbl' },
] as const

const VALUES = [
  { titleKey: 'valTrustT',     bodyKey: 'valTrustB',     Icon: TrustIcon },
  { titleKey: 'valSimpleT',    bodyKey: 'valSimpleB',    Icon: SimpleIcon },
  { titleKey: 'valCommunityT', bodyKey: 'valCommunityB', Icon: CommunityIcon },
] as const

export default function About() {
  const { t } = useTranslation()

  return (
    <>
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <section className="container-x py-14 text-center">
        <h1 className="h-section mb-4">{t('aboutTitle')}</h1>
        <p className="text-[14px] sm:text-[15px] text-muted max-w-2xl mx-auto">{t('aboutLead')}</p>
      </section>

      <section className="container-x py-10 grid lg:grid-cols-2 items-center gap-10">
        <div className="relative order-2 lg:order-1">
          <div className="bg-grey2/50 h-[280px] sm:h-[380px] w-full max-w-[560px] rounded-tl-[120px]" aria-hidden="true" />
          <Image
            src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
            alt={t('aboutMissionTitle')}
            width={1200}
            height={800}
            loading="lazy"
            className="absolute top-12 start-12 w-[80%] max-w-[540px] h-[220px] sm:h-[320px] object-cover rounded-tl-[120px] shadow-card"
          />
        </div>

        <div className="order-1 lg:order-2 space-y-4">
          <h2 className="text-[20px] sm:text-[24px] font-semibold">{t('aboutMissionTitle')}</h2>
          <p className="text-[14px] sm:text-[15px] leading-[1.7] text-ink/90">{t('aboutMissionBody')}</p>
        </div>
      </section>

      <section className="bg-band py-12" aria-label={t('aboutTitle')}>
        <div className="container-x grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <article key={s.lblKey} className="card p-6 text-center space-y-2">
              <p className="text-[22px] sm:text-[28px] font-bold text-brand">{t(s.valKey)}</p>
              <p className="text-[14px] sm:text-[16px] text-muted">{t(s.lblKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x py-14 grid lg:grid-cols-2 items-center gap-10">
        <div className="space-y-4">
          <h2 className="text-[20px] sm:text-[24px] font-semibold">{t('aboutStoryTitle')}</h2>
          <p className="text-[14px] sm:text-[15px] leading-[1.7] text-ink/90">{t('aboutStoryBody')}</p>
        </div>

        <div className="relative">
          <div className="bg-brand-soft h-[280px] sm:h-[380px] w-full max-w-[560px] rounded-tr-[120px] ms-auto" aria-hidden="true" />
          <Image
            src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80"
            alt={t('aboutStoryTitle')}
            width={1200}
            height={800}
            loading="lazy"
            className="absolute top-12 end-12 w-[80%] max-w-[540px] h-[220px] sm:h-[320px] object-cover rounded-tr-[120px] shadow-card"
          />
        </div>
      </section>

      <section className="container-x py-14">
        <h2 className="h-section text-center mb-10">{t('valuesTitle')}</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {VALUES.map((v) => (
            <article key={v.titleKey} className="card p-8 space-y-4">
              <span className="feature-icon" aria-hidden="true"><v.Icon /></span>
              <h3 className="text-[14px] sm:text-[15px] font-semibold">{t(v.titleKey)}</h3>
              <p className="text-[16px] text-ink/90 leading-[1.7]">{t(v.bodyKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x py-14">
        <div className="card p-8 sm:p-12 text-center space-y-6 bg-brand-soft">
          <h2 className="text-[20px] sm:text-[24px] font-semibold">{t('aboutCtaTitle')}</h2>
          <p className="text-[14px] sm:text-[15px] text-ink/90 max-w-xl mx-auto">{t('aboutCtaBody')}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link href="/Electronics" className="btn-primary btn-md">{t('aboutCtaPrimary')}</Link>
            <Link href="/AddPost/PostAd/AdInfo" className="btn-outline btn-md">{t('aboutCtaSecondary')}</Link>
          </div>
        </div>
      </section>
    </>
  )
}
