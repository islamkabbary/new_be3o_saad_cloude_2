import axios from 'axios'
import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { User } from '@/types/user'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  password_confirmation?: string
  phone?: string
}

export interface LoginResponse {
  token?: string
  user?: User
  two_factor_required?: boolean
  session_id?: string
}

async function persistToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('userToken', token)
    try {
      await axios.post('/api/auth/set-token', { token })
    } catch (err) {
      console.error('[Auth] Failed to persist server-side cookie:', err)
    }
  }
}

async function clearToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('userToken')
    try {
      await axios.post('/api/auth/clear-token')
    } catch (err) {
      console.error('[Auth] Failed to clear server-side cookie:', err)
    }
  }
}

export const authService = {
  async login(input: LoginInput) {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', input)
    if (data.data?.token) {
      await persistToken(data.data.token)
    }
    return data
  },

  async register(input: RegisterInput) {
    const { data } = await api.post<ApiResponse<{ user: User }>>('/auth/register', input)
    return data
  },

  async logout() {
    try {
      await api.post<ApiResponse<unknown>>('/auth/logout')
    } finally {
      await clearToken()
    }
  },

  async forgotPassword(email: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/auth/forgot-password', { email })
    return data
  },

  async resetPassword(token: string, password: string, password_confirmation?: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/auth/reset-password', {
      token,
      password,
      password_confirmation: password_confirmation ?? password,
    })
    return data
  },

  async verifyEmail(token: string) {
    const { data } = await api.get<ApiResponse<unknown>>(`/auth/verify/${token}`)
    return data
  },

  async resendVerification(email: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/auth/resend-verification', { email })
    return data
  },

  async verifyTwoFactor(session_id: string, code: string) {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/2fa/verify', {
      session_id,
      code,
    })
    if (data.data?.token) {
      await persistToken(data.data.token)
    }
    return data
  },

  persistToken,
  clearToken,
}
