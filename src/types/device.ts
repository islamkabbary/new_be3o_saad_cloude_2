export type DevicePlatform = 'ios' | 'android' | 'web'

export interface UserDevice {
  id: number
  platform: DevicePlatform
  device_id?: string | null
  app_version?: string | null
  last_active_at?: string | null
  is_current: boolean
  created_at: string
}

export interface RegisterDeviceInput {
  fcm_token: string
  platform: DevicePlatform
  device_id?: string
  app_version?: string
}
