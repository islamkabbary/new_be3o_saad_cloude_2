import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type {
  Ad,
  AdListItem,
  AdStatus,
  CreateAdInput,
  ListAdsFilters,
  UserAdsFilters,
} from '@/types/ad'

function buildAdFormData(input: CreateAdInput): FormData {
  const fd = new FormData()
  fd.append('category_id', String(input.category_id))
  fd.append('title', input.title)
  fd.append('description', input.description)
  if (input.price !== undefined && input.price !== null) fd.append('price', String(input.price))
  if (input.currency) fd.append('currency', input.currency)
  if (input.condition) fd.append('condition', input.condition)

  fd.append('location[governorate]', input.location.governorate)
  fd.append('location[city]', input.location.city)
  if (input.location.area) fd.append('location[area]', input.location.area)
  if (input.location.latitude !== undefined && input.location.latitude !== null) {
    fd.append('location[latitude]', String(input.location.latitude))
  }
  if (input.location.longitude !== undefined && input.location.longitude !== null) {
    fd.append('location[longitude]', String(input.location.longitude))
  }

  input.images?.forEach((file) => fd.append('images[]', file))

  input.attributes?.forEach((attr, idx) => {
    fd.append(`attributes[${idx}][id]`, String(attr.id))
    if (attr.value !== null && attr.value !== undefined) {
      fd.append(`attributes[${idx}][value]`, String(attr.value))
    }
  })

  return fd
}

export const adsService = {
  async list(filters: ListAdsFilters = {}) {
    const { data } = await api.get<ApiResponse<AdListItem[]>>('/ads', { params: filters })
    return data
  },

  async show(id: number | string) {
    const { data } = await api.get<ApiResponse<Ad>>(`/ads/${id}`)
    return data
  },

  async related(id: number | string) {
    const { data } = await api.get<ApiResponse<AdListItem[]>>(`/ads/${id}/related`)
    return data
  },

  async myAds(filters: UserAdsFilters = {}) {
    const { data } = await api.get<ApiResponse<AdListItem[]>>('/user/ads', { params: filters })
    return data
  },

  async create(input: CreateAdInput) {
    const fd = buildAdFormData(input)
    const { data } = await api.post<ApiResponse<Ad>>('/ads', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async update(id: number, input: CreateAdInput) {
    const fd = buildAdFormData(input)
    fd.append('_method', 'PUT')
    const { data } = await api.post<ApiResponse<Ad>>(`/ads/${id}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async destroy(id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/ads/${id}`)
    return data
  },

  async changeStatus(id: number, status: AdStatus) {
    const { data } = await api.patch<ApiResponse<Ad>>(`/ads/${id}/status`, { status })
    return data
  },

  async reorderImages(id: number, images: Array<{ id: number; sort_order: number }>) {
    const { data } = await api.patch<ApiResponse<Ad>>(`/ads/${id}/images/reorder`, { images })
    return data
  },

  async setPrimaryImage(id: number, imageId: number) {
    const { data } = await api.patch<ApiResponse<Ad>>(
      `/ads/${id}/images/${imageId}/primary`,
    )
    return data
  },

  async revealContact(id: number) {
    const { data } = await api.post<ApiResponse<unknown>>(`/ads/${id}/contact-revealed`)
    return data
  },

  async priceSuggestion(params: { category_id: number; condition?: string; city?: string }) {
    const { data } = await api.get<ApiResponse<{ p10: number; p50: number; p90: number }>>(
      '/ads/price-suggestion',
      { params },
    )
    return data
  },

  /**
   * Map view. Backend returns a raw GeoJSON FeatureCollection (NOT wrapped).
   * `bbox` is "west,south,east,north".
   */
  async getMap(params: { bbox: string; zoom?: number; category_id?: number }) {
    const { data } = await api.get<unknown>('/ads/map', { params })
    return data as GeoJSON.FeatureCollection<GeoJSON.Point, { count: number; ad_id?: number }>
  },

  async uploadVideo(id: number, video: File) {
    const fd = new FormData()
    fd.append('video', video)
    const { data } = await api.post<ApiResponse<{ video: { id: number; url: string } }>>(
      `/ads/${id}/videos`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  },
}
