'use client'

import { use } from 'react'
import ReviewsSection from '@/app/_components/ReviewsSection'

export default function SellerReviewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const sellerId = Number(id)

  return (
    <main className="container-x py-8">
      <ReviewsSection sellerId={sellerId} inline={false} />
    </main>
  )
}
