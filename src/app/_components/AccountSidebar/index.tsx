'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useContext } from 'react'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'

type NavKey =
  | 'profile'
  | 'dashboard'
  | 'postAd'
  | 'myAds'
  | 'favorites'
  | 'savedSearches'
  | 'recentlyViewed'
  | 'notifications'
  | 'messages'
  | 'settings'

const ITEMS: Array<{
  key: NavKey
  href: string
  labelKey: string
  icon: React.JSX.Element
}> = [
  {
    key: 'profile',
    href: '/AddPost/EditProfile',
    labelKey: 'editProfile',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  },
  {
    key: 'dashboard',
    href: '/AddPost/Dashboard',
    labelKey: 'dash_title',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" />
        <rect x="14" y="3" width="7" height="5" />
        <rect x="14" y="12" width="7" height="9" />
        <rect x="3" y="16" width="7" height="5" />
      </svg>
    ),
  },
  {
    key: 'postAd',
    href: '/AddPost/PostAd/AdInfo',
    labelKey: 'postAnAdNav',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    ),
  },
  {
    key: 'myAds',
    href: '/AddPost/MyAds',
    labelKey: 'myAds',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    ),
  },
  {
    key: 'favorites',
    href: '/AddPost/FavAds',
    labelKey: 'favoriteAds',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    key: 'savedSearches',
    href: '/AddPost/SavedSearches',
    labelKey: 'ss_title',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
        <path d="m9 11 2 2 4-4" />
      </svg>
    ),
  },
  {
    key: 'recentlyViewed',
    href: '/AddPost/RecentlyViewed',
    labelKey: 'rv_title',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    key: 'notifications',
    href: '/AddPost/Notifications',
    labelKey: 'notif_title',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  {
    key: 'messages',
    href: '/AddPost/Messages',
    labelKey: 'messagesNav',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    key: 'settings',
    href: '/AddPost/Settings',
    labelKey: 'set_title',
    icon: (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
]

function activeKey(pathname: string): NavKey | '' {
  if (pathname.startsWith('/AddPost/EditProfile') || pathname === '/AddPost/Account') return 'profile'
  if (pathname.startsWith('/AddPost/Dashboard')) return 'dashboard'
  if (pathname.startsWith('/AddPost/PostAd')) return 'postAd'
  if (pathname.startsWith('/AddPost/MyAds')) return 'myAds'
  if (pathname.startsWith('/AddPost/FavAds')) return 'favorites'
  if (pathname.startsWith('/AddPost/SavedSearches')) return 'savedSearches'
  if (pathname.startsWith('/AddPost/RecentlyViewed')) return 'recentlyViewed'
  if (pathname.startsWith('/AddPost/Notifications')) return 'notifications'
  if (pathname.startsWith('/AddPost/Messages')) return 'messages'
  if (pathname.startsWith('/AddPost/Settings')) return 'settings'
  return ''
}

export default function AccountSidebar() {
  const { t } = useTranslation()
  const { user, logout } = useContext(UserContext)
  const pathname = usePathname() ?? ''
  const active = activeKey(pathname)

  return (
    <aside className="account-card" aria-label={t('myProfile')}>
      <div className="flex flex-col items-center gap-1 p-6 pb-8">
        <Image
          src={FALLBACK_AVATAR}
          alt={user?.name ?? t('myProfile')}
          width={80}
          height={80}
          loading="lazy"
          className="account-avatar"
        />
        <p className="mt-3 text-[15px] font-semibold">{user?.name ?? '—'}</p>
        <p className="text-[12px] text-muted">{user?.email ?? ''}</p>
      </div>

      <hr className="border-line mx-6" />

      <nav className="px-6 py-4" aria-label={t('myProfile')}>
        <ul className="space-y-1">
          {ITEMS.map((item) => {
            const isActive = active === item.key
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`account-nav-item ${isActive ? 'account-nav-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.icon}
                  <span>{t(item.labelKey)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-6 pb-6 pt-2 flex justify-center">
        <button type="button" onClick={() => logout()} className="logout-btn">
          <span>{t('logout')}</span>
        </button>
      </div>
    </aside>
  )
}
