'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from '@/app/Context/I18nContext'

export default function Header() {
  const { t } = useTranslation()

  return (
    <section className="container-x pt-14 pb-10 grid lg:grid-cols-2 items-center gap-10">
      <div className="max-w-xl">
        <h1 className="text-[26px] sm:text-[32px] leading-tight font-semibold">
          <span>{t('heroLead')}</span>
          <span className="brand-underline font-bold">
            <span>{t('heroAccent')}</span>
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
        </h1>
        <p className="mt-5 text-[14px] sm:text-[15px] text-ink/90 max-w-[460px]">{t('heroSub')}</p>
        <div className="mt-8 flex items-center gap-3">
          <Link href="/Electronics" className="btn-primary btn-md">{t('buyNow')}</Link>
          <Link href="#why-be3o" className="btn-outline btn-md">{t('learnMore')}</Link>
        </div>
      </div>

      <div className="relative">
        <Image
          src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1200&q=80"
          alt={t('heroAlt')}
          width={1200}
          height={800}
          priority
          className="w-full h-[280px] sm:h-[380px] lg:h-[429px] object-cover rounded-2xl shadow-card"
        />
      </div>
    </section>
  )
}
