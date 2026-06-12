export type KycDocumentType =
  | 'id'
  | 'passport'
  | 'driving_license'
  | 'business_license'
  | 'trade_register'

export type KycStatus = 'pending' | 'in_review' | 'approved' | 'rejected'

export interface KycSubmission {
  id: number
  document_type: KycDocumentType
  status: KycStatus
  rejection_reason?: string | null
  document_url?: string | null
  selfie_url?: string | null
  reviewed_at?: string | null
  created_at: string
}

export interface SubmitKycInput {
  document_type: KycDocumentType
  document: File
  selfie?: File | null
}
