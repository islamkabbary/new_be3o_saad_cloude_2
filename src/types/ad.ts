import type { Category } from './category'
import type { PublicSeller } from './user'

export type AdStatus = 'draft' | 'active' | 'sold' | 'expired'
export type AdCondition = 'new' | 'used' | 'refurbished'
export type Currency = 'EGP' | 'USD' | 'SAR' | 'AED'

export interface AdImage {
  id: number
  url: string
  is_primary: boolean
  sort_order: number
}

export interface AdAttributeValue {
  id: number
  key?: string
  label?: string
  value: string | number | boolean | null
}

export interface AdLocation {
  governorate: string
  city: string
  area?: string | null
  latitude?: number | null
  longitude?: number | null
}

export interface AdListItem {
  id: number
  title: string
  price: number | null
  currency: Currency
  display_price?: number | null
  condition?: AdCondition | null
  city?: string | null
  country?: string | null
  created_at: string
  image_url?: string | null
  category?: Pick<Category, 'id' | 'name'>
  seller?: PublicSeller
  is_favorited?: boolean
  status?: AdStatus
}

export interface Ad extends AdListItem {
  description: string
  images: AdImage[]
  attributes: AdAttributeValue[]
  location?: AdLocation
}

export interface ListAdsFilters {
  page?: number
  per_page?: number
  search?: string
  category_id?: number
  min_price?: number
  max_price?: number
  condition?: AdCondition
  country?: string
  city?: string
  sort_by?: 'newest' | 'price_asc' | 'price_desc' | 'relevance'
  display_currency?: Currency
  with_facets?: boolean
}

export interface UserAdsFilters {
  page?: number
  per_page?: number
  status?: AdStatus
}

export interface CreateAdInput {
  category_id: number
  title: string
  description: string
  price?: number | null
  currency?: Currency
  condition?: AdCondition
  location: AdLocation
  images?: File[]
  attributes?: Array<{ id: number; value: string | number | boolean | null }>
}
