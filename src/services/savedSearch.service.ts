import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { AdListItem } from '@/types/ad'
import type { SavedSearch, CreateSavedSearchInput } from '@/types/savedSearch'

export const savedSearchService = {
  async list(params?: { page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<SavedSearch[]>>('/user/saved-searches', { params })
    return data
  },

  async show(id: number) {
    const { data } = await api.get<ApiResponse<{ saved_search: SavedSearch }>>(
      `/user/saved-searches/${id}`,
    )
    return data
  },

  async create(input: CreateSavedSearchInput) {
    const { data } = await api.post<ApiResponse<{ saved_search: SavedSearch }>>(
      '/user/saved-searches',
      input,
    )
    return data
  },

  async update(id: number, input: Partial<CreateSavedSearchInput>) {
    const { data } = await api.put<ApiResponse<{ saved_search: SavedSearch }>>(
      `/user/saved-searches/${id}`,
      input,
    )
    return data
  },

  async destroy(id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/saved-searches/${id}`)
    return data
  },

  async run(id: number, params?: { page?: number; per_page?: number }) {
    const { data } = await api.post<ApiResponse<AdListItem[]>>(
      `/user/saved-searches/${id}/run`,
      null,
      { params },
    )
    return data
  },
}
