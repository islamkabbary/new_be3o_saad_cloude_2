export interface User {
  id: number
  name: string
  email: string
  phone?: string | null
  image?: string | null
  email_verified_at?: string | null
  phone_verified_at?: string | null
  created_at?: string
}

export interface UserProfileDetails extends User {
  bio?: string | null
  rating_avg?: number
  reviews_count?: number
  is_verified?: boolean
  verified_id_type?: string | null
}

export interface PublicSeller {
  id: number
  name: string
  image?: string | null
  is_verified?: boolean
  rating_avg?: number
  reviews_count?: number
}

export interface UserAddress {
  id: number
  label?: string | null
  governorate: string
  city: string
  area?: string | null
  address?: string | null
  latitude?: number | null
  longitude?: number | null
  is_primary: boolean
  created_at?: string
}

export interface UpdateProfileInput {
  name?: string
  phone?: string
  bio?: string
  image?: File | null
}

export interface CreateAddressInput {
  label?: string
  governorate: string
  city: string
  area?: string
  address?: string
  latitude?: number
  longitude?: number
  is_primary?: boolean
}
