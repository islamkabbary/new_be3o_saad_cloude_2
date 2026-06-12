import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Report, CreateReportInput } from '@/types/report'

export const reportService = {
  async create(input: CreateReportInput) {
    const { data } = await api.post<ApiResponse<{ report: Report }>>('/reports', input)
    return data
  },
}
