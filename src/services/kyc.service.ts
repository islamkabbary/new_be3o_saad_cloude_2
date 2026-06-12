import api from '@/lib/api'
import type { ApiResponse } from '@/lib/apiTypes'
import type { KycSubmission, SubmitKycInput } from '@/types/kyc'

export const kycService = {
  async status() {
    const { data } = await api.get<ApiResponse<{ kyc: KycSubmission | null }>>(
      '/user/kyc/status',
    )
    return data
  },

  async submit(input: SubmitKycInput) {
    const fd = new FormData()
    fd.append('document_type', input.document_type)
    fd.append('document', input.document)
    if (input.selfie) fd.append('selfie', input.selfie)
    const { data } = await api.post<ApiResponse<{ kyc: KycSubmission }>>(
      '/user/kyc/submit',
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  },
}
