import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Notification, UnreadCount } from '@/types/notification'

export const notificationService = {
  async list(params?: { page?: number; per_page?: number; only_unread?: boolean }) {
    const { data } = await api.get<ApiResponse<Notification[]>>('/user/notifications', { params })
    return data
  },

  async unreadCount() {
    const { data } = await api.get<ApiResponse<UnreadCount>>('/user/notifications/unread-count')
    return data
  },

  async markRead(id: string) {
    const { data } = await api.patch<ApiResponse<{ notification: Notification }>>(
      `/user/notifications/${id}/read`,
    )
    return data
  },

  async markAllRead() {
    const { data } = await api.patch<ApiResponse<{ marked_read: number }>>(
      '/user/notifications/read-all',
    )
    return data
  },
}
