export type ConsentType = 'terms' | 'privacy' | 'marketing' | 'analytics' | 'cookies'

export interface Consent {
  id: number
  type: ConsentType
  version: string
  accepted_at: string | null
  revoked_at?: string | null
  is_active: boolean
}

export interface ConsentAcceptInput {
  type: ConsentType
  version?: string
}
