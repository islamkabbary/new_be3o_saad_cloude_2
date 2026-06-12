'use client'

/**
 * Firebase Cloud Messaging client.
 *
 * Feature-flagged on `NEXT_PUBLIC_FIREBASE_API_KEY` + related env vars.
 * When env vars are missing, every function no-ops gracefully — local
 * dev works fine without Firebase set up.
 *
 * Required env vars (set in `.env.local`):
 *   NEXT_PUBLIC_FIREBASE_API_KEY
 *   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
 *   NEXT_PUBLIC_FIREBASE_PROJECT_ID
 *   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
 *   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
 *   NEXT_PUBLIC_FIREBASE_APP_ID
 *   NEXT_PUBLIC_FCM_VAPID_KEY
 */
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
  type Messaging,
} from 'firebase/messaging'

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const VAPID_KEY = process.env.NEXT_PUBLIC_FCM_VAPID_KEY

export function isFcmConfigured(): boolean {
  return !!(config.apiKey && config.projectId && config.appId && VAPID_KEY)
}

let appInstance: FirebaseApp | null = null
let messagingInstance: Messaging | null = null

async function ensureMessaging(): Promise<Messaging | null> {
  if (!isFcmConfigured() || typeof window === 'undefined') return null
  if (!(await isSupported())) return null
  if (!appInstance) {
    appInstance = getApps()[0] ?? initializeApp(config as Record<string, string>)
  }
  if (!messagingInstance) {
    messagingInstance = getMessaging(appInstance)
  }
  return messagingInstance
}

/**
 * Ask the browser for notification permission (returns 'granted' / 'denied' / 'default').
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === 'undefined') return 'denied'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  return await Notification.requestPermission()
}

function buildSwUrl(): string {
  // The public SW reads its config from URL params so it stays a static file.
  const params = new URLSearchParams()
  if (config.apiKey) params.set('apiKey', config.apiKey)
  if (config.authDomain) params.set('authDomain', config.authDomain)
  if (config.projectId) params.set('projectId', config.projectId)
  if (config.storageBucket) params.set('storageBucket', config.storageBucket)
  if (config.messagingSenderId) params.set('messagingSenderId', config.messagingSenderId)
  if (config.appId) params.set('appId', config.appId)
  return `/firebase-messaging-sw.js?${params.toString()}`
}

/**
 * Register the SW + return the FCM token. Returns null if not configured,
 * permission denied, or any failure.
 */
export async function getFcmToken(): Promise<string | null> {
  const messaging = await ensureMessaging()
  if (!messaging) return null
  try {
    const swReg = await navigator.serviceWorker.register(buildSwUrl())
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swReg,
    })
    return token || null
  } catch (err) {
    console.warn('[FCM] getToken failed:', err)
    return null
  }
}

/**
 * Subscribe to foreground messages. Returns an unsubscribe function.
 */
export async function onForegroundMessage(
  handler: (payload: { title?: string; body?: string; data?: Record<string, string> }) => void,
): Promise<() => void> {
  const messaging = await ensureMessaging()
  if (!messaging) return () => undefined
  return onMessage(messaging, (payload) => {
    handler({
      title: payload.notification?.title,
      body: payload.notification?.body,
      data: payload.data as Record<string, string> | undefined,
    })
  })
}
