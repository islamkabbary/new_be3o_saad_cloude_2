import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { TwoFactorSetup } from '@/types/twoFactor'

export const twoFactorService = {
  async enable() {
    const { data } = await api.post<ApiResponse<TwoFactorSetup>>('/user/2fa/enable')
    return data
  },

  async confirm(code: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/user/2fa/confirm', { code })
    return data
  },

  async disable(code: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/user/2fa/disable', { code })
    return data
  },
}
