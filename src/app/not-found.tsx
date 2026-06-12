'use client'

import Link from 'next/link'
import AuthTopbar from './_components/AuthTopbar'
import Footer from './_mainlayout/_footer/page'
import { useTranslation } from './Context/I18nContext'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <>
      <AuthTopbar />
      <main id="main" className="flex-1 grid place-items-center container-x py-20">
        <div className="text-center max-w-md space-y-6">
          <p className="text-[120px] sm:text-[160px] font-bold text-brand leading-none">404</p>
          <h1 className="text-[20px] sm:text-[26px] font-semibold">{t('nfTitle')}</h1>
          <p className="text-[16px] text-muted">{t('nfBody')}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/" className="btn-primary btn-md">{t('nfHome')}</Link>
            <Link href="/Login" className="btn-outline btn-md">{t('login')}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
