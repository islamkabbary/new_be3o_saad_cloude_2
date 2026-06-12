export type ReportTargetType = 'ad' | 'user' | 'message' | 'review'

export type ReportReason =
  | 'spam'
  | 'fake'
  | 'scam'
  | 'inappropriate'
  | 'duplicate'
  | 'harassment'
  | 'other'

export type ReportStatus = 'pending' | 'reviewing' | 'actioned' | 'dismissed'

export interface Report {
  id: number
  reportable_type: string
  reportable_id: number
  reason: ReportReason
  description?: string | null
  status: ReportStatus
  created_at: string
}

export interface CreateReportInput {
  type: ReportTargetType
  id: number
  reason: ReportReason
  description?: string
}
