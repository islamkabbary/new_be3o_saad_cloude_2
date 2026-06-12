import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { DataExportJob } from '@/types/dataExport'

export const dataExportService = {
  async request() {
    const { data } = await api.post<ApiResponse<DataExportJob>>('/user/data-export')
    return data
  },

  /**
   * The download endpoint is a signed URL. Returns the absolute URL so the
   * caller can `window.open()` it or anchor `<a download>` to it.
   */
  buildDownloadUrl(token: string): string {
    const base = process.env.NEXT_PUBLIC_API_URL || ''
    return `${base}/user/data-export/${encodeURIComponent(token)}`
  },
}
