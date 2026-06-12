export interface PaginationMeta {
  current_page: number
  total_pages: number
  items_per_page: number
  total_items: number
  next_page_url: string | null
  prev_page_url: string | null
}

export interface ApiResponse<T> {
  success: boolean
  code: number
  message: string
  data: T
  pagination?: PaginationMeta
}

export interface ApiErrorPayload {
  code: number
  message: string
  errors?: Record<string, string[]>
}
