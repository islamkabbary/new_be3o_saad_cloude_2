import type { PublicSeller } from './user'

export type ModerationState =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'auto_flagged'
  | 'under_review'

export type AppealStatus = 'pending' | 'approved' | 'rejected'

export interface ModerationDecision {
  id: number
  decision: ModerationState
  reason?: string | null
  notes?: string | null
  decided_at: string
}

export interface ModerationAppeal {
  id: number
  reason: string
  status: AppealStatus
  admin_response?: string | null
  created_at: string
  resolved_at?: string | null
}

export interface MyAdModeration {
  ad_id: number
  state: ModerationState
  reason?: string | null
  decisions: ModerationDecision[]
  appeals: ModerationAppeal[]
  can_appeal: boolean
}

export interface AdStatusSurvey {
  id?: number
  ad_id: number
  did_sell?: boolean | null
  sold_via?: 'be3o' | 'external' | null
  buyer_id?: number | null
  no_sale_reason?: 'price' | 'location' | 'quality' | 'no_interest' | 'other' | null
  no_sale_note?: string | null
  participants?: PublicSeller[]
  created_at?: string
}

export interface SubmitSurveyInput {
  did_sell: boolean
  sold_via?: 'be3o' | 'external'
  buyer_id?: number
  no_sale_reason?: 'price' | 'location' | 'quality' | 'no_interest' | 'other'
  no_sale_note?: string
}
