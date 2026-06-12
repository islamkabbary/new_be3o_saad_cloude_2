import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { ErasureRequest } from '@/types/dataExport'

export const erasureService = {
  async request() {
    const { data } = await api.delete<ApiResponse<ErasureRequest>>('/user')
    return data
  },

  async cancel() {
    const { data } = await api.post<ApiResponse<unknown>>('/user/cancel-deletion')
    return data
  },
}
