export type NotificationKind =
  | 'message.received'
  | 'offer.received'
  | 'offer.accepted'
  | 'offer.rejected'
  | 'ad.approved'
  | 'ad.rejected'
  | 'ad.sold'
  | 'ad.expired'
  | 'review.received'
  | 'kyc.approved'
  | 'kyc.rejected'
  | 'saved_search.match'
  | 'system'

export interface Notification {
  id: string
  type: NotificationKind | string
  title: string
  body?: string | null
  action_url?: string | null
  icon?: string | null
  data?: Record<string, unknown>
  read_at: string | null
  created_at: string
}

export interface UnreadCount {
  unread: number
}
