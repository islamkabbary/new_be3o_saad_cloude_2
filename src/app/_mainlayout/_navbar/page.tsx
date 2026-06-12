'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/app/Context/ThemeContext'
import { useTranslation } from '@/app/Context/I18nContext'
import NotificationBell from '@/app/_components/NotificationBell'

type PageKey =
  | 'home'
  | 'vehicles'
  | 'electronics'
  | 'clothes'
  | 'furniture'
  | 'watches'
  | 'jobs'
  | 'contact'
  | 'about'
  | ''

const PATH_TO_PAGE: Record<string, PageKey> = {
  '/': 'home',
  '/HomePage': 'home',
  '/Vehicle': 'vehicles',
  '/Electronics': 'electronics',
  '/Clothes': 'clothes',
  '/Furniture': 'furniture',
  '/Watches': 'watches',
  '/Jobs': 'jobs',
  '/Contact': 'contact',
  '/About': 'about',
}

const CATEGORY_HREFS: Record<string, string> = {
  vehicles: '/Vehicle',
  electronics: '/Electronics',
  clothes: '/Clothes',
  furniture: '/Furniture',
  watches: '/Watches',
  jobs: '/Jobs',
}

function useClickOutside(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onClose])
}

export default function Navbar() {
  const pathname = usePathname()
  const currentPage: PageKey = PATH_TO_PAGE[pathname] ?? ''
  const { theme, toggleTheme } = useTheme()
  const { t, lang, setLang, toggleLang } = useTranslation()

  const [mobileNav, setMobileNav] = useState(false)
  const [countryOpen, setCountryOpen] = useState(false)
  const [allCatsOpen, setAllCatsOpen] = useState(false)

  const countryRef = useRef<HTMLDivElement | null>(null)
  const allCatsRef = useRef<HTMLLIElement | null>(null)

  useClickOutside(countryRef, () => setCountryOpen(false))
  useClickOutside(allCatsRef, () => setAllCatsOpen(false))

  const isActive = (key: PageKey) => currentPage === key

  return (
    <header className="sticky top-0 z-40 bg-panel shadow-card">
      <div className="flex items-center gap-4 lg:gap-8 container-x py-3">
        <Link href="/" className="text-[20px] text-[#267E80] tracking-tight">
          Be3o
        </Link>

        <div className="hidden md:flex flex-1 items-stretch max-w-[690px] gap-4">
          <form action="/Search" method="get" className="search-wrap" role="search">
            <label htmlFor="hdr-search" className="sr-only">{t('search')}</label>
            <input
              id="hdr-search"
              name="q"
              type="search"
              placeholder={t('search')}
              className="input-search"
            />
            <button type="submit" className="search-loc-btn" aria-label={t('search')}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#09537C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </form>

          <div className="relative" ref={countryRef}>
            <button
              type="button"
              onClick={() => setCountryOpen((v) => !v)}
              className="combo-btn"
              aria-expanded={countryOpen}
              aria-label={t('country')}
            >
              <span className="flex items-center gap-1">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>{t('country')}</span>
              </span>
              <svg
                aria-hidden="true"
                className={`transition ${countryOpen ? 'rotate-180' : ''}`}
                width="14"
                height="14"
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
            {countryOpen && (
              <div className="combo-menu" role="menu">
                <button className="combo-item" role="menuitem">{t('country')}</button>
                <button className="combo-item" role="menuitem">{t('uae')}</button>
                <button className="combo-item" role="menuitem">{t('ksa')}</button>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleLang}
          className="hidden md:flex items-center gap-2 text-[14px] text-ink shrink-0 hover:text-brand transition cursor-pointer"
          aria-label={t('switchLang')}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="hidden md:grid place-items-center w-9 h-9 rounded-full text-ink hover:bg-brand-soft hover:text-brand transition cursor-pointer shrink-0"
          aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'light' ? (
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          )}
        </button>

        <div className="hidden lg:flex items-center gap-4">
          <NotificationBell />
          <Link href="/AddPost/Messages" className="icon-btn" aria-label={t('chat')}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </Link>
          <Link href="/AddPost/FavAds" className="icon-btn" aria-label={t('wishlist')}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </Link>
          <Link href="/AddPost/Account" className="icon-btn" aria-label={t('account')}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>
        </div>

        <Link href="/AddPost/PostAd/AdInfo" className="cta-post">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M12 8v8M8 12h8" />
          </svg>
          <span>{t('postAd')}</span>
        </Link>

        <button
          type="button"
          className="md:hidden ms-auto cursor-pointer"
          onClick={() => setMobileNav((v) => !v)}
          aria-label={t('menu')}
          aria-expanded={mobileNav}
          aria-controls="mobile-sheet"
        >
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
      </div>

      <nav className="bg-panel border-t border-line/40 hidden md:block" aria-label={t('mainNav')}>
        <ul className="flex items-center justify-center gap-5 lg:gap-9 container-x py-2.5 text-[14px] lg:text-[15px]">
          <li>
            <Link href="/" className={isActive('home') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('home') ? 'page' : undefined}>
              {t('home')}
            </Link>
          </li>
          <li>
            <Link href="/Vehicle" className={isActive('vehicles') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('vehicles') ? 'page' : undefined}>
              {t('vehicles')}
            </Link>
          </li>
          <li>
            <Link href="/Electronics" className={isActive('electronics') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('electronics') ? 'page' : undefined}>
              {t('electronics')}
            </Link>
          </li>
          <li>
            <Link href="/Clothes" className={isActive('clothes') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('clothes') ? 'page' : undefined}>
              {t('clothes')}
            </Link>
          </li>
          <li>
            <Link href="/Furniture" className={isActive('furniture') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('furniture') ? 'page' : undefined}>
              {t('furniture')}
            </Link>
          </li>
          <li className="relative" ref={allCatsRef}>
            <button
              type="button"
              onClick={() => setAllCatsOpen((v) => !v)}
              className="flex items-center gap-1 nav-link cursor-pointer"
              aria-expanded={allCatsOpen}
            >
              <span>{t('allCategories')}</span>
              <svg aria-hidden="true" className={`transition ${allCatsOpen ? 'rotate-180' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {allCatsOpen && (
              <div className="absolute start-1/2 -translate-x-1/2 top-full mt-2 w-48 bg-panel rounded-md shadow-card border border-line p-2 z-40" role="menu">
                {Object.entries(CATEGORY_HREFS).map(([key, href]) => (
                  <Link key={key} href={href} role="menuitem" className="block px-3 py-2 rounded hover:bg-bg text-sm" onClick={() => setAllCatsOpen(false)}>
                    {t(key)}
                  </Link>
                ))}
              </div>
            )}
          </li>
          <li>
            <Link href="/Contact" className={isActive('contact') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('contact') ? 'page' : undefined}>
              {t('contact')}
            </Link>
          </li>
          <li>
            <Link href="/About" className={isActive('about') ? 'nav-link-active' : 'nav-link'} aria-current={isActive('about') ? 'page' : undefined}>
              {t('about')}
            </Link>
          </li>
        </ul>
      </nav>

      {mobileNav && (
        <div id="mobile-sheet" className="md:hidden border-t border-line/40 bg-panel px-6 py-4 space-y-3">
          <input
            type="text"
            placeholder={t('search')}
            aria-label={t('search')}
            className="w-full px-4 py-2 border border-line rounded text-sm bg-panel text-ink"
          />
          <Link href="/" onClick={() => setMobileNav(false)} className="block py-2 border-b border-line/50">{t('home')}</Link>
          {(['vehicles', 'electronics', 'clothes', 'furniture'] as const).map((key) => (
            <Link
              key={key}
              href={CATEGORY_HREFS[key]}
              onClick={() => setMobileNav(false)}
              className="block py-2 border-b border-line/50"
            >
              {t(key)}
            </Link>
          ))}
          <Link href="/Contact" onClick={() => setMobileNav(false)} className="block py-2 border-b border-line/50">{t('contact')}</Link>
          <Link href="/About" onClick={() => setMobileNav(false)} className="block py-2 border-b border-line/50">{t('about')}</Link>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link href="/Login" className="btn-outline btn-sm">{t('login')}</Link>
            <Link href="/Register" className="btn-primary btn-sm">{t('signup')}</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="btn-outline btn-sm w-full">
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button type="button" onClick={toggleTheme} className="btn-outline btn-sm w-full">
              {theme === 'dark' ? t('lightMode') : t('darkMode')}
            </button>
          </div>
          <Link href="/AddPost/PostAd/AdInfo" onClick={() => setMobileNav(false)} className="btn-primary btn-sm w-full">
            + {t('postAd')}
          </Link>
        </div>
      )}
    </header>
  )
}
