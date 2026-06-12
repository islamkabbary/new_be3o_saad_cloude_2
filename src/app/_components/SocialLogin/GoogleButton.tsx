'use client'

/**
 * Google Sign-In via Google Identity Services (GIS).
 * Loads the GIS script on demand and exchanges the credential JWT
 * with the backend at /auth/social/google/token.
 *
 * Requires NEXT_PUBLIC_GOOGLE_CLIENT_ID. When unset, the button is shown
 * disabled with a "Coming soon" title so it does not break local dev.
 */
import { useContext, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { socialAuthService } from '@/services/socialAuth.service'
import { authService } from '@/services/auth.service'
import { extractApiError } from '@/lib/handleApiError'

interface GoogleCredentialResponse {
  credential: string
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: { client_id: string; callback: (r: GoogleCredentialResponse) => void }) => void
          prompt: () => void
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void
        }
      }
    }
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client'

function loadGis(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('SSR'))
  if (window.google?.accounts?.id) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('GIS load failed')), { once: true })
      return
    }
    const s = document.createElement('script')
    s.src = GIS_SRC
    s.async = true
    s.defer = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('GIS load failed'))
    document.head.appendChild(s)
  })
}

export default function GoogleButton({ label }: { label: string }) {
  const router = useRouter()
  const { t } = useTranslation()
  const { toast } = useToast()
  const { setIsLoggedIn, setUser } = useContext(UserContext)
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!clientId || !containerRef.current) return
    let canceled = false
    ;(async () => {
      try {
        await loadGis()
        if (canceled || !containerRef.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (res) => {
            try {
              const apiRes = await socialAuthService.loginWithToken('google', {
                identity_token: res.credential,
              })
              if (apiRes.success && apiRes.data.token) {
                await authService.persistToken(apiRes.data.token)
                setIsLoggedIn(true)
                setUser(apiRes.data.user)
                router.push('/')
              }
            } catch (err) {
              toast.error(extractApiError(err, t('social_failed')).message)
            }
          },
        })
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          width: 320,
          text: 'continue_with',
        })
      } catch {
        // GIS load failed — leave the fallback button visible
      }
    })()
    return () => {
      canceled = true
    }
  }, [clientId, router, setIsLoggedIn, setUser, t, toast])

  if (!clientId) {
    return (
      <button type="button" className="social-btn" disabled title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID">
        <span>{label}</span>
      </button>
    )
  }

  return <div ref={containerRef} className="flex justify-center" />
}
