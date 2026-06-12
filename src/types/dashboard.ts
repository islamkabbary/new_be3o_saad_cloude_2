import type { AdListItem } from './ad'

export interface DashboardTotals {
  active_ads: number
  sold_ads: number
  total_views: number
  total_messages: number
  unread_messages: number
  rating_avg: number
  reviews_count: number
}

export interface DashboardNeedsAttention {
  kyc_pending: boolean
  kyc_rejected: boolean
  pending_appeals: number
  expiring_soon: number
}

export interface DashboardActivity {
  id: string
  type: 'sale' | 'review' | 'offer' | 'message' | 'view'
  title: string
  body?: string | null
  url?: string | null
  created_at: string
}

export interface SellerDashboard {
  totals: DashboardTotals
  top_ad: AdListItem | null
  needs_attention: DashboardNeedsAttention
  recent_activity: DashboardActivity[]
}
