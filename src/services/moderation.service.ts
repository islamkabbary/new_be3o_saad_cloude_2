import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { MyAdModeration, AdStatusSurvey, SubmitSurveyInput } from '@/types/moderation'
import type { PublicSeller } from '@/types/user'

export const moderationService = {
  async getStatus(adId: number) {
    const { data } = await api.get<ApiResponse<{ moderation: MyAdModeration }>>(
      `/user/ads/${adId}/moderation`,
    )
    return data
  },

  async submitAppeal(adId: number, reason: string) {
    const { data } = await api.post<ApiResponse<{ moderation: MyAdModeration; appeal_id: number }>>(
      `/user/ads/${adId}/appeal`,
      { reason },
    )
    return data
  },

  async getSurvey(adId: number) {
    const { data } = await api.get<ApiResponse<{
      survey: AdStatusSurvey | null
      ad: { id: number; title: string; status: string; expires_at?: string | null }
      participants: PublicSeller[]
    }>>(`/user/ads/${adId}/survey`)
    return data
  },

  async submitSurvey(adId: number, input: SubmitSurveyInput) {
    const { data } = await api.post<ApiResponse<{ survey: AdStatusSurvey; redirect?: string }>>(
      `/user/ads/${adId}/survey`,
      input,
    )
    return data
  },
}
