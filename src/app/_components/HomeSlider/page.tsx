'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { categoriesService } from '@/services/categories.service'
import type { Category } from '@/types/category'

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

function CarIcon() { return <svg {...ICON_PROPS}><path d="M5 17h14M5 17 7 11h10l2 6M5 17v3M19 17v3M7 14h10" /><circle cx="7.5" cy="17" r="1.5" /><circle cx="16.5" cy="17" r="1.5" /></svg> }
function SofaIcon() { return <svg {...ICON_PROPS}><path d="M3 13a3 3 0 0 1 6 0v3h6v-3a3 3 0 0 1 6 0v6H3v-6z" /><path d="M5 16V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" /></svg> }
function TvIcon() { return <svg {...ICON_PROPS}><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg> }
function WatchIcon() { return <svg {...ICON_PROPS}><circle cx="12" cy="12" r="6" /><path d="M9 6 8 2h8l-1 4M9 18l-1 4h8l-1-4M12 9v3l2 1" /></svg> }
function JobIcon() { return <svg {...ICON_PROPS}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></svg> }
function ShirtIcon() { return <svg {...ICON_PROPS}><path d="M9 3 5 6 3 10l3 2 1-2v11h10V10l1 2 3-2-2-4-4-3-3 2-3-2z" /></svg> }

type SliderKey = 'furniture' | 'electronics' | 'vehicles' | 'watches' | 'jobs' | 'clothes'

const CATEGORIES: Array<{
  key: SliderKey
  href: string
  hints: string[]
  Icon: () => React.JSX.Element
}> = [
  { key: 'furniture',   href: '/Furniture',   hints: ['furniture', 'أثاث', 'اثاث'],          Icon: SofaIcon  },
  { key: 'electronics', href: '/Electronics', hints: ['electronics', 'إلكترونيات'],           Icon: TvIcon    },
  { key: 'vehicles',    href: '/Vehicle',     hints: ['vehicles', 'cars', 'سيارات', 'مركبات'], Icon: CarIcon   },
  { key: 'watches',     href: '/Watches',     hints: ['watches', 'ساعات'],                    Icon: WatchIcon },
  { key: 'jobs',        href: '/Jobs',        hints: ['jobs', 'وظائف'],                       Icon: JobIcon   },
  { key: 'clothes',     href: '/Clothes',     hints: ['clothes', 'fashion', 'ملابس'],         Icon: ShirtIcon },
]

function findCount(tree: Category[], hints: string[]): number {
  const lower = hints.map((h) => h.toLowerCase())
  function walk(nodes: Category[]): number {
    for (const node of nodes) {
      const name = (node.name || '').toLowerCase()
      if (lower.some((h) => name.includes(h))) return node.ad_count ?? 0
      if (node.children?.length) {
        const found = walk(node.children)
        if (found) return found
      }
    }
    return 0
  }
  return walk(tree)
}

export default function HomeSlider() {
  const { t, lang } = useTranslation()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [activeIdx, setActiveIdx] = useState(2)
  const [counts, setCounts] = useState<Record<SliderKey, number>>({
    furniture: 0, electronics: 0, vehicles: 0, watches: 0, jobs: 0, clothes: 0,
  })

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await categoriesService.getTree()
        if (cancelled) return
        const tree = res.data?.tree || []
        setCounts({
          furniture:   findCount(tree, CATEGORIES[0].hints),
          electronics: findCount(tree, CATEGORIES[1].hints),
          vehicles:    findCount(tree, CATEGORIES[2].hints),
          watches:     findCount(tree, CATEGORIES[3].hints),
          jobs:        findCount(tree, CATEGORIES[4].hints),
          clothes:     findCount(tree, CATEGORIES[5].hints),
        })
      } catch {
        // Keep zero counts if tree fails — UI still renders.
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  function scrollCats(dir: -1 | 1) {
    if (!scrollRef.current) return
    const sign = lang === 'ar' ? -1 : 1
    scrollRef.current.scrollBy({ left: dir * 320 * sign, behavior: 'smooth' })
  }

  return (
    <section className="bg-band py-10" aria-label={t('categories')}>
      <div className="container-x flex items-center gap-3">
        <button type="button" onClick={() => scrollCats(-1)} aria-label={t('prev')} className="arrow-btn">
          <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div ref={scrollRef} className="flex-1 overflow-x-auto scrollbar-none">
          <ul className="flex items-stretch gap-7 min-w-max px-1">
            {CATEGORIES.map((cat, i) => (
              <li key={cat.key + i}>
                <Link
                  href={cat.href}
                  onClick={() => setActiveIdx(i)}
                  className={`category-tile ${activeIdx === i ? 'category-tile-active' : ''}`}
                >
                  <span className="feature-icon" aria-hidden="true">
                    <cat.Icon />
                  </span>
                  <span className="font-semibold text-[16px]">{t(cat.key)}</span>
                  <span className="text-[14px] text-muted">{counts[cat.key]} {t('ads')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <button type="button" onClick={() => scrollCats(1)} aria-label={t('next')} className="arrow-btn">
          <svg aria-hidden="true" className="flip-rtl" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </section>
  )
}
