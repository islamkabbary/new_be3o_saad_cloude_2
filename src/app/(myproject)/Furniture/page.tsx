import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Furniture',
  description: 'Buy and sell furniture on Be3ly — sofas, beds, tables, and home décor.',
}

export default function Furniture() {
  return <CategoryPage category="furniture" />
}
