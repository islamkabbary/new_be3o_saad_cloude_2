import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { ExperimentVariants } from '@/types/experiment'

export const experimentService = {
  async list() {
    const { data } = await api.get<ApiResponse<{ variants: ExperimentVariants }>>(
      '/user/experiments',
    )
    return data
  },
}
