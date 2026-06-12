import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type {
  User,
  UserProfileDetails,
  UserAddress,
  UpdateProfileInput,
  CreateAddressInput,
} from '@/types/user'

function buildProfileFormData(input: UpdateProfileInput): FormData {
  const fd = new FormData()
  if (input.name !== undefined) fd.append('name', input.name)
  if (input.phone !== undefined) fd.append('phone', input.phone)
  if (input.bio !== undefined) fd.append('bio', input.bio)
  if (input.image instanceof File) fd.append('image', input.image)
  return fd
}

export const userService = {
  async getProfile() {
    const { data } = await api.get<ApiResponse<User>>('/user/profile')
    return data
  },

  async updateProfile(input: UpdateProfileInput) {
    const hasFile = input.image instanceof File
    if (hasFile) {
      const fd = buildProfileFormData(input)
      // Laravel needs _method=PUT for multipart updates
      fd.append('_method', 'PUT')
      const { data } = await api.post<ApiResponse<User>>('/user/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    }
    const { data } = await api.put<ApiResponse<User>>('/user/profile', input)
    return data
  },

  async getProfileDetails() {
    const { data } = await api.get<ApiResponse<UserProfileDetails>>('/user/profile/details')
    return data
  },

  async updateProfileDetails(input: Partial<UserProfileDetails>) {
    const { data } = await api.put<ApiResponse<UserProfileDetails>>('/user/profile/details', input)
    return data
  },

  async getPublicProfile(userId: number) {
    const { data } = await api.get<ApiResponse<UserProfileDetails>>(`/users/${userId}/public`)
    return data
  },

  async listAddresses() {
    const { data } = await api.get<ApiResponse<UserAddress[]>>('/user/addresses')
    return data
  },

  async createAddress(input: CreateAddressInput) {
    const { data } = await api.post<ApiResponse<UserAddress>>('/user/addresses', input)
    return data
  },

  async updateAddress(id: number, input: Partial<CreateAddressInput>) {
    const { data } = await api.put<ApiResponse<UserAddress>>(`/user/addresses/${id}`, input)
    return data
  },

  async deleteAddress(id: number) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/user/addresses/${id}`)
    return data
  },

  async setPrimaryAddress(id: number) {
    const { data } = await api.patch<ApiResponse<UserAddress>>(`/user/addresses/${id}/primary`)
    return data
  },

  async sendPhoneOtp(phone: string) {
    const { data } = await api.post<ApiResponse<unknown>>('/user/phone/send-otp', { phone })
    return data
  },

  async verifyPhoneOtp(phone: string, otp: string) {
    const { data } = await api.post<ApiResponse<{ phone_verified_at: string }>>(
      '/user/phone/verify',
      { phone, otp },
    )
    return data
  },
}
