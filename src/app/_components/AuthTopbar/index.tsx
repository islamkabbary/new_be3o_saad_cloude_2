'use client'

import Link from 'next/link'
import { useTheme } from '@/app/Context/ThemeContext'
import { useTranslation } from '@/app/Context/I18nContext'

export default function AuthTopbar() {
  const { theme, toggleTheme } = useTheme()
  const { t, lang, toggleLang } = useTranslation()

  return (
    <header className="bg-bg">
      <div className="topbar">
        <Link href="/" className="topbar-logo">Be3o</Link>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLang}
            className="topbar-lang"
            aria-label={t('switchLang')}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
            </svg>
            <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="grid place-items-center w-9 h-9 rounded-full text-ink hover:bg-brand-soft hover:text-brand transition cursor-pointer"
            aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'light' ? (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
          </button>

          <Link href="/" className="topbar-back">
            <svg
              aria-hidden="true"
              className="flip-rtl"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>{t('back')}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
