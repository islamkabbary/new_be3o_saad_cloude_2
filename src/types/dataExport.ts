export type DataExportStatus = 'queued' | 'processing' | 'ready' | 'failed' | 'expired'

export interface DataExportJob {
  id?: number
  status: DataExportStatus
  download_token?: string | null
  download_url?: string | null
  requested_at: string
  expires_at?: string | null
}

export interface ErasureRequest {
  cooldown_days: number
  pending_deletion_at: string
}
