import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { LegalVersions } from '@/types/legal'

export const legalService = {
  async versions() {
    const { data } = await api.get<ApiResponse<{ versions: LegalVersions }>>('/legal/versions')
    return data
  },
}
