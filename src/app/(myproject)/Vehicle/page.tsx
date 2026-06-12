import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Vehicles',
  description: 'Buy and sell cars, motorcycles, and vehicles on Be3ly — Egypt\'s vehicle classifieds.',
}

export default function Vehicle() {
  return <CategoryPage category="vehicles" />
}
