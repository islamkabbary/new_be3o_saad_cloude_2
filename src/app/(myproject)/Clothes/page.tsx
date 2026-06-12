import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Clothes',
  description: "Shop new and used clothing on Be3ly — men's, women's, and kids' fashion in Egypt.",
}

export default function Clothes() {
  return <CategoryPage category="clothes" />
}
