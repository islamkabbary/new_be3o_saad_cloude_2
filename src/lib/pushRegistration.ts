/**
 * Push notification lifecycle helpers.
 *
 * - registerPushOnLogin: called after login. Asks permission only if the
 *   user already granted it (no auto-prompt — call promptAndRegister
 *   explicitly when the user opts in).
 * - promptAndRegister: requests browser permission, registers SW, gets
 *   FCM token, POSTs to /user/devices.
 * - unregisterPush: best-effort cleanup on logout.
 */
import { getFcmToken, isFcmConfigured, requestNotificationPermission } from './firebase'
import { deviceService } from '@/services/device.service'

const DEVICE_ID_KEY = 'be3o_device_id'
const FCM_TOKEN_KEY = 'be3o_fcm_token'

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return ''
  let id = window.localStorage.getItem(DEVICE_ID_KEY)
  if (!id) {
    id = 'web-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    window.localStorage.setItem(DEVICE_ID_KEY, id)
  }
  return id
}

async function registerToken(token: string): Promise<void> {
  const deviceId = getOrCreateDeviceId()
  try {
    await deviceService.register({
      fcm_token: token,
      platform: 'web',
      device_id: deviceId,
      app_version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
    })
    window.localStorage.setItem(FCM_TOKEN_KEY, token)
  } catch (err) {
    console.warn('[Push] registerToken failed:', err)
  }
}

/**
 * Quietly try to register the device IF the user already granted permission.
 * Use on app boot / login to avoid surprising permission prompts.
 */
export async function registerPushOnLogin(): Promise<void> {
  if (!isFcmConfigured()) return
  if (typeof Notification === 'undefined') return
  if (Notification.permission !== 'granted') return
  const token = await getFcmToken()
  if (!token) return
  await registerToken(token)
}

/**
 * Explicitly prompt and register. Returns true on success.
 */
export async function promptAndRegister(): Promise<boolean> {
  if (!isFcmConfigured()) return false
  const perm = await requestNotificationPermission()
  if (perm !== 'granted') return false
  const token = await getFcmToken()
  if (!token) return false
  await registerToken(token)
  return true
}

/**
 * Best-effort cleanup. The backend /user/devices/{id} delete needs a
 * server-side ID we don't have client-side — so we just clear local
 * markers. The server purges stale tokens on its own (FCM unregistered
 * tokens fail at send-time and get cleaned up by a scheduled job).
 */
export function unregisterPushLocal(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(FCM_TOKEN_KEY)
}
