import type { PublicSeller } from './user'

export type MessageType = 'text' | 'image' | 'voice' | 'offer' | 'system'
export type ConversationRole = 'buyer' | 'seller' | 'all'
export type OfferStatus = 'pending' | 'accepted' | 'rejected'

export interface ConversationAd {
  id: number
  title: string
  price: number | null
  currency: string | null
  image_url?: string | null
  status?: string
}

export interface Conversation {
  id: number
  ad: ConversationAd | null
  buyer: PublicSeller | null
  seller: PublicSeller | null
  last_message?: {
    id: number
    message_type: MessageType
    content?: string | null
    sent_at: string
    sender_id: number | null
  } | null
  unread_count: number
  is_blocked: boolean
  blocked_by?: number | null
  created_at: string
  updated_at?: string
}

export interface Message {
  id: number
  conversation_id: number
  sender_id: number | null
  recipient_id: number | null
  message_type: MessageType
  content?: string | null
  attachment_url?: string | null
  offer_amount?: number | null
  offer_status?: OfferStatus | null
  is_read: boolean
  is_system: boolean
  sent_at: string
  read_at?: string | null
}

export interface SendMessageInput {
  message_type: MessageType
  content?: string
  attachment?: File | null
  voice?: File | null
  offer_amount?: number
}

export interface StartConversationInput {
  ad_id: number
  initial_message?: string
}
