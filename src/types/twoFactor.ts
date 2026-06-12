export interface TwoFactorSetup {
  secret: string
  qr_url: string
  recovery_codes?: string[]
}

export interface TwoFactorStatus {
  enabled: boolean
  confirmed_at?: string | null
}
