import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'

export const searchService = {
  async autocomplete(q: string, category_id?: number) {
    const { data } = await api.get<ApiResponse<{ suggestions: string[] }>>(
      '/search/autocomplete',
      { params: { q, category_id } },
    )
    return data
  },

  async trending() {
    const { data } = await api.get<
      ApiResponse<{ trending: Array<{ query: string; count: number }> }>
    >('/search/trending')
    return data
  },
}
