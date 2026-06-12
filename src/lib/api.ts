import axios, { AxiosError } from 'axios'
import type { ApiErrorPayload } from './apiTypes'

const apiUrl = process.env.NEXT_PUBLIC_API_URL
if (!apiUrl) {
  throw new Error(
    '[api.ts] NEXT_PUBLIC_API_URL is not defined. ' +
    'Create a .env.local file based on .env.example and set this variable.'
  )
}

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    Accept: 'application/json',
  },
})

// Auto-attach Authorization + lang header on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('userToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    const lang = localStorage.getItem('be3o_lang') || 'ar'
    config.headers.lang = lang
  }
  return config
})

// Auto-logout on 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const hadToken = !!localStorage.getItem('userToken')
      localStorage.removeItem('userToken')
      try {
        await axios.post('/api/auth/clear-token')
      } catch (cookieErr) {
        console.error('[Auth] Failed to clear cookie on 401:', cookieErr)
      }
      // Only force-redirect if we previously had a token (session expired).
      // For requests made without a token (public endpoints), let the caller handle it.
      if (hadToken && !window.location.pathname.startsWith('/Login')) {
        window.location.href = '/Login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
