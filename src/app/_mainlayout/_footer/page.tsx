'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'

const CATEGORY_HREFS: Record<string, string> = {
  vehicles: '/Vehicle',
  electronics: '/Electronics',
  watches: '/Watches',
  furniture: '/Furniture',
  jobs: '/Jobs',
  clothes: '/Clothes',
}

export default function Footer() {
  const { t, lang, setLang } = useTranslation()
  const [langOpen, setLangOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setLangOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <footer className="mt-16 bg-panel shadow-up">
      <div className="container-x py-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10">
        <div className="col-span-2 md:col-span-1">
          <p className="text-[30px] font-medium text-brand">Be3o</p>
          <p className="mt-8 text-[16px]"><span>{t('followUs')}</span> :</p>
          <div className="mt-3 flex items-center gap-4">
            <a href="#" aria-label="Facebook" className="grid place-items-center w-8 h-8 rounded-full bg-[#1877F2] text-white">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H8v-2.9h2.4V9.8c0-2.4 1.4-3.7 3.6-3.7 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.5.7-1.5 1.5v1.8h2.6l-.4 2.9h-2.2v7A10 10 0 0 0 22 12z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="grid place-items-center w-8 h-8 rounded-lg"
              style={{ background: 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)' }}
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <p className="footer-heading">{t('categories')}</p>
          <ul className="space-y-3 text-[16px]">
            {(['vehicles', 'electronics', 'watches', 'furniture', 'jobs', 'clothes'] as const).map((key) => (
              <li key={key}>
                <Link href={CATEGORY_HREFS[key]} className="footer-link">{t(key)}</Link>
              </li>
            ))}
            <li>
              <Link href="/" className="footer-link">{t('allCategories')}</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="footer-heading">{t('categories')}</p>
          <ul className="space-y-3 text-[16px]">
            {(['vehicles', 'electronics', 'watches', 'furniture'] as const).map((key) => (
              <li key={key}>
                <Link href={CATEGORY_HREFS[key]} className="footer-link">{t(key)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="footer-heading">{t('quickLinks')}</p>
          <ul className="space-y-3 text-[16px]">
            <li><Link href="/Contact" className="footer-link">{t('contact')}</Link></li>
            <li><Link href="/Login" className="footer-link">{t('login')}</Link></li>
            <li><Link href="/Register" className="footer-link">{t('signup')}</Link></li>
            <li><Link href="/Terms" className="footer-link">{t('terms')}</Link></li>
            <li><Link href="/Privacy" className="footer-link">{t('privacy')}</Link></li>
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1">
          <p className="footer-heading">{t('language')}</p>
          <div className="relative" ref={ref}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              className="lang-select-btn"
              aria-expanded={langOpen}
              aria-label={t('language')}
            >
              <span>{lang === 'en' ? 'English' : 'العربية'}</span>
              <svg
                aria-hidden="true"
                className={`transition ${langOpen ? 'rotate-180' : ''}`}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {langOpen && (
              <div className="lang-menu" role="menu">
                <button
                  type="button"
                  onClick={() => { setLang('en'); setLangOpen(false) }}
                  className="lang-item"
                  role="menuitem"
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => { setLang('ar'); setLangOpen(false) }}
                  className="lang-item"
                  role="menuitem"
                >
                  العربية
                </button>
              </div>
            )}
          </div>

          <p className="mt-6 footer-heading"><span>{t('apps')}</span> :</p>
          <div className="space-y-2">
            <a href="#" className="app-badge">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9-.7 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.1.8 1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8-.1-.1-2.6-1-2.6-3.6zM14.1 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.6 2.8-1.4z" />
              </svg>
              <div className="app-badge-cap">
                <div className="text-[10px]">{t('availOn')}</div>
                <div className="text-[14px] font-semibold">App Store</div>
              </div>
            </a>
            <a href="#" className="app-badge">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M3 3.4v17.2L13 12 3 3.4z" />
                <path fill="#FBBC04" d="M13 12 3 20.6 16.5 13 13 12z" />
                <path fill="#34A853" d="M3 3.4 16.5 11 21 13l-4.5 2-13.5 7.6L3 3.4z" opacity=".5" />
                <path fill="#4285F4" d="m21 12-4.5-2.6L13 12l3.5 2.6L21 12z" />
              </svg>
              <div className="app-badge-cap">
                <div className="text-[10px]">{t('getOn')}</div>
                <div className="text-[14px] font-semibold">Google Play</div>
              </div>
            </a>
            <a href="#" className="app-badge">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="#fff">
                <path d="M12 2 4 6v6c0 5 3.4 9.7 8 10 4.6-.3 8-5 8-10V6l-8-4z" />
              </svg>
              <div className="app-badge-cap">
                <div className="text-[10px]">{t('availOn')}</div>
                <div className="text-[14px] font-semibold">AppGallery</div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
