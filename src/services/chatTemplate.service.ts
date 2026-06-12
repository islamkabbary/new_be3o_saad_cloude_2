import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { ChatTemplateRole, ChatTemplatesResponse } from '@/types/chatTemplate'

export const chatTemplateService = {
  async list(role?: ChatTemplateRole) {
    const { data } = await api.get<ApiResponse<ChatTemplatesResponse>>('/chat/templates', {
      params: role ? { role } : undefined,
    })
    return data
  },
}
