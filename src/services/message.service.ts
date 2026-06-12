import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { Message, SendMessageInput } from '@/types/message'

function buildSendFormData(input: SendMessageInput): FormData {
  const fd = new FormData()
  fd.append('message_type', input.message_type)
  if (input.content !== undefined && input.content !== null) {
    fd.append('content', input.content)
  }
  if (input.offer_amount !== undefined) {
    fd.append('offer_amount', String(input.offer_amount))
  }
  if (input.attachment) {
    fd.append('attachment', input.attachment)
  }
  if (input.voice) {
    fd.append('voice', input.voice)
  }
  return fd
}

export const messageService = {
  async list(conversationId: number, params?: { page?: number; per_page?: number }) {
    const { data } = await api.get<ApiResponse<Message[]>>(
      `/user/conversations/${conversationId}/messages`,
      { params },
    )
    return data
  },

  async send(conversationId: number, input: SendMessageInput) {
    const hasFile = !!(input.attachment || input.voice)
    if (hasFile) {
      const fd = buildSendFormData(input)
      const { data } = await api.post<ApiResponse<{ message: Message }>>(
        `/user/conversations/${conversationId}/messages`,
        fd,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      return data
    }
    const { data } = await api.post<ApiResponse<{ message: Message }>>(
      `/user/conversations/${conversationId}/messages`,
      input,
    )
    return data
  },

  async markRead(conversationId: number) {
    const { data } = await api.patch<ApiResponse<{ marked_read: number }>>(
      `/user/conversations/${conversationId}/messages/read`,
    )
    return data
  },

  async acceptOffer(conversationId: number, messageId: number) {
    const { data } = await api.post<ApiResponse<{ message: Message }>>(
      `/user/conversations/${conversationId}/messages/${messageId}/accept-offer`,
    )
    return data
  },

  async rejectOffer(conversationId: number, messageId: number) {
    const { data } = await api.post<ApiResponse<{ message: Message }>>(
      `/user/conversations/${conversationId}/messages/${messageId}/reject-offer`,
    )
    return data
  },
}
