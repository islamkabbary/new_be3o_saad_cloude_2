import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { SellerDashboard } from '@/types/dashboard'

export const dashboardService = {
  async get() {
    const { data } = await api.get<ApiResponse<{ dashboard: SellerDashboard }>>(
      '/user/dashboard',
    )
    return data
  },
}
