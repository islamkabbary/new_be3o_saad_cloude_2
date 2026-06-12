import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { UserDevice, RegisterDeviceInput } from '@/types/device'

export const deviceService = {
  async list() {
    const { data } = await api.get<ApiResponse<{ devices: UserDevice[] }>>('/user/devices')
    return data
  },

  async register(input: RegisterDeviceInput) {
    const { data } = await api.post<ApiResponse<{ device: UserDevice }>>('/user/devices', input)
    return data
  },

  async destroy(id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/devices/${id}`)
    return data
  },
}
