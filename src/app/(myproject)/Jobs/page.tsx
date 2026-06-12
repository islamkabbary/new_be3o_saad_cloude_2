import type { Metadata } from 'next'
import CategoryPage from '@/app/_components/CategoryPage'

export const metadata: Metadata = {
  title: 'Jobs',
  description: "Find job listings and post job openings on Be3ly — Egypt's job classifieds.",
}

export default function Jobs() {
  return <CategoryPage category="jobs" />
}
