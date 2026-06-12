import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { AdListItem } from '@/types/ad'

export const recentlyViewedService = {
  async list(params?: { limit?: number }) {
    const { data } = await api.get<ApiResponse<{ items: AdListItem[] }>>(
      '/user/recently-viewed',
      { params },
    )
    return data
  },

  async clear() {
    const { data } = await api.delete<ApiResponse<unknown>>('/user/recently-viewed')
    return data
  },
}
