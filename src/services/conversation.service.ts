import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Conversation, StartConversationInput, ConversationRole } from '@/types/message'

export const conversationService = {
  async list(params?: { as?: ConversationRole; page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<Conversation[]>>('/user/conversations', { params })
    return data
  },

  async show(id: number) {
    const { data } = await api.get<ApiResponse<{ conversation: Conversation }>>(
      `/user/conversations/${id}`,
    )
    return data
  },

  async start(input: StartConversationInput) {
    const { data } = await api.post<ApiResponse<{ conversation: Conversation }>>(
      '/user/conversations',
      input,
    )
    return data
  },

  async block(id: number) {
    const { data } = await api.post<ApiResponse<{ conversation: Conversation }>>(
      `/user/conversations/${id}/block`,
    )
    return data
  },

  async unblock(id: number) {
    const { data } = await api.post<ApiResponse<{ conversation: Conversation }>>(
      `/user/conversations/${id}/unblock`,
    )
    return data
  },
}
