import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { ContactMessageInput, ContactMessageReceipt } from '@/types/contact'

export const contactService = {
  async send(input: ContactMessageInput) {
    const { data } = await api.post<ApiResponse<ContactMessageReceipt>>('/contact', input)
    return data
  },
}
