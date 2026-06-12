import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Watches',
  description: 'Find new and used watches for sale on Be3ly — luxury, smart, and casual watches.',
}

export default function Watches() {
  return <CategoryPage category="watches" />
}
