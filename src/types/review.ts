import type { PublicSeller } from './user'

export type TransactionType = 'purchase' | 'sale' | 'rent'

export interface Review {
  id: number
  reviewer: PublicSeller | null
  reviewee_id: number
  ad_id?: number | null
  rating: number
  title?: string | null
  comment?: string | null
  transaction_type?: TransactionType | null
  is_anonymous: boolean
  helpful_count: number
  not_helpful_count: number
  my_vote?: 'helpful' | 'not_helpful' | null
  created_at: string
}

export interface ReviewStats {
  count: number
  average: number
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>
}

export interface ReviewsForUser {
  stats: ReviewStats
  items: Review[]
}

export interface CreateReviewInput {
  reviewee_id: number
  ad_id?: number
  rating: number
  title?: string
  comment?: string
  transaction_type?: TransactionType
  is_anonymous?: boolean
}
