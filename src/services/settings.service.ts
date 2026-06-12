import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'

export type PublicSettings = Record<string, unknown>

export const settingsService = {
  async getPublic() {
    const { data } = await api.get<ApiResponse<{ settings: PublicSettings }>>('/settings/public')
    return data
  },
}
