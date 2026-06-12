import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { AdListItem } from '@/types/ad'

export const favoritesService = {
  async list(params?: { page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<AdListItem[]>>('/user/favorites', { params })
    return data
  },

  async add(ad_id: number) {
    const { data } = await api.post<ApiResponse<unknown>>('/user/favorites', { ad_id })
    return data
  },

  async remove(ad_id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/favorites/${ad_id}`)
    return data
  },
}
