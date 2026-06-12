import { AxiosError, isAxiosError } from 'axios'
import type { ApiErrorPayload } from './apiTypes'

export interface ExtractedApiError {
  status: number
  message: string
  fieldErrors: Record<string, string>
}

function flattenFieldErrors(errors?: Record<string, string[]>): Record<string, string> {
  if (!errors) return {}
  const result: Record<string, string> = {}
  for (const [key, msgs] of Object.entries(errors)) {
    if (Array.isArray(msgs) && msgs.length > 0) {
      result[key] = msgs[0]
    }
  }
  return result
}

export function extractApiError(error: unknown, fallback = 'Something went wrong'): ExtractedApiError {
  if (isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorPayload>
    const payload = axiosErr.response?.data
    return {
      status: axiosErr.response?.status ?? 0,
      message: payload?.message || axiosErr.message || fallback,
      fieldErrors: flattenFieldErrors(payload?.errors),
    }
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message || fallback, fieldErrors: {} }
  }
  return { status: 0, message: fallback, fieldErrors: {} }
}
