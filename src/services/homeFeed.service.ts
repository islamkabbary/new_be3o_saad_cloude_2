import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { HomeFeed } from '@/types/homeFeed'

export const homeFeedService = {
  async get() {
    const { data } = await api.get<ApiResponse<HomeFeed>>('/home/feed')
    return data
  },
}
