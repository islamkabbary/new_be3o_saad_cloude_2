export interface SavedSearchCriteria {
  search?: string
  category_id?: number
  min_price?: number
  max_price?: number
  condition?: string
  country?: string
  city?: string
  sort_by?: string
  [key: string]: unknown
}

export interface SavedSearch {
  id: number
  name: string
  criteria: SavedSearchCriteria
  notify_email: boolean
  notify_push: boolean
  last_run_at?: string | null
  new_matches_count?: number
  created_at: string
  updated_at?: string
}

export interface CreateSavedSearchInput {
  name: string
  criteria: SavedSearchCriteria
  notify_email?: boolean
  notify_push?: boolean
}
