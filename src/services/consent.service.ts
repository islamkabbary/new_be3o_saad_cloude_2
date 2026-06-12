import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Consent, ConsentAcceptInput, ConsentType } from '@/types/consent'

export const consentService = {
  async list(params?: { page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<Consent[]>>('/user/consents', { params })
    return data
  },

  async accept(input: ConsentAcceptInput) {
    const { data } = await api.post<ApiResponse<{ consent: Consent }>>(
      '/user/consents/accept',
      input,
    )
    return data
  },

  async revoke(type: ConsentType) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/consents/${type}`)
    return data
  },
}
