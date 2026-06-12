import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Review, ReviewsForUser, CreateReviewInput } from '@/types/review'

export const reviewService = {
  async show(id: number) {
    const { data } = await api.get<ApiResponse<{ review: Review }>>(`/reviews/${id}`)
    return data
  },

  async vote(id: number, isHelpful: boolean) {
    const { data } = await api.post<ApiResponse<{ helpful_count: number; not_helpful_count: number }>>(
      `/reviews/${id}/vote`,
      { is_helpful: isHelpful },
    )
    return data
  },

  async create(input: CreateReviewInput) {
    const { data } = await api.post<ApiResponse<{ review: Review }>>('/user/reviews', input)
    return data
  },

  async destroy(id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/reviews/${id}`)
    return data
  },

  async forUser(
    userId: number,
    params?: { page?: number; per_page?: number; sort?: 'recent' | 'helpful' | 'highest' | 'lowest' },
  ) {
    const { data } = await api.get<ApiResponse<ReviewsForUser>>(
      `/users/${userId}/reviews`,
      { params },
    )
    return data
  },
}
