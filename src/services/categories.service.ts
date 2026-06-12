import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Category, CategoryAttribute } from '@/types/category'

export const categoriesService = {
  async list(params?: { page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<Category[]>>('/categories', { params })
    return data
  },

  async getTree(country?: string) {
    const { data } = await api.get<ApiResponse<{ tree: Category[] }>>('/categories/tree', {
      params: country ? { country } : undefined,
    })
    return data
  },

  async getChildren(id: number) {
    const { data } = await api.get<ApiResponse<Category>>(`/categories/${id}/children`)
    return data
  },

  async getAttributes(id: number) {
    const { data } = await api.get<
      ApiResponse<{ category_id: number; attributes: CategoryAttribute[] }>
    >(`/categories/${id}/attributes`)
    return data
  },
}
