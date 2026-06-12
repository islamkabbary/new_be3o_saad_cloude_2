import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { User } from '@/types/user'

export type SocialProvider = 'google' | 'apple' | 'facebook'

export interface SocialTokenInput {
  access_token?: string
  identity_token?: string
}

export interface SocialAuthResult {
  token: string
  user: User
}

export const socialAuthService = {
  async loginWithToken(provider: SocialProvider, input: SocialTokenInput) {
    const { data } = await api.post<ApiResponse<SocialAuthResult>>(
      `/auth/social/${provider}/token`,
      input,
    )
    return data
  },
}
