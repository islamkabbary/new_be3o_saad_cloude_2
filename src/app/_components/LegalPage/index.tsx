'use client'

import Link from 'next/link'
import { useTranslation } from '@/app/Context/I18nContext'

export interface LegalSection {
  id: string
  hKey: string
  bKey: string
}

interface Props {
  titleKey: string
  lastUpdatedKey: string
  leadKey: string
  sections: LegalSection[]
}

export default function LegalPage({ titleKey, lastUpdatedKey, leadKey, sections }: Props) {
  const { t } = useTranslation()

  return (
    <main id="main" className="container-x py-10">
      <a href="#main" className="skip-link">{t('skipToMain')}</a>

      <header className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="h-section mb-3">{t(titleKey)}</h1>
        <p className="text-[14px] text-muted mb-4">{t(lastUpdatedKey)}</p>
        <p className="text-[14px] sm:text-[15px] text-ink/90">{t(leadKey)}</p>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)] gap-6 items-start">
        <aside className="card p-6 lg:sticky lg:top-24" aria-label={t('termsTocTitle')}>
          <p className="text-[16px] font-semibold mb-4">{t('termsTocTitle')}</p>
          <nav>
            <ol className="space-y-2 text-[14px]">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted hover:text-brand transition">{t(s.hKey)}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="panel-pad space-y-10 leading-[1.8]">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 space-y-3">
              <h2 className="text-[16px] sm:text-[18px] font-semibold">{t(s.hKey)}</h2>
              <p className="text-[16px] text-ink/90">{t(s.bKey)}</p>
            </section>
          ))}

          <hr className="border-line" />

          <p className="text-[14px] text-muted">
            <Link href="/Contact" className="text-brand hover:underline font-medium">{t('contact')}</Link>
            {' · '}
            <Link href="/Privacy" className="text-brand hover:underline font-medium">{t('privacy')}</Link>
          </p>
        </article>
      </div>
    </main>
  )
}
