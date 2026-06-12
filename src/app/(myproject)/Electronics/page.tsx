import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Electronics',
  description: 'Browse the latest electronics ads on Be3ly — phones, laptops, tablets, and more.',
}

export default function Electronics() {
  return <CategoryPage category="electronics" />
}
