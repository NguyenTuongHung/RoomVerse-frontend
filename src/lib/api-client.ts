import { getApiBaseUrl } from './env'
import type { ApiResponse } from '../types/api'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const baseUrl = getApiBaseUrl()
  const normalizedPath = path.replace(/^\/+/, '')
  const url = `${baseUrl}/${normalizedPath}`

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...init?.headers,
      },
    })
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Network error'
    throw new ApiError(0, 'NETWORK_ERROR', `Không thể kết nối Backend: ${detail}`)
  }

  let payload: ApiResponse<T> | null = null
  try {
    payload = (await response.json()) as ApiResponse<T>
  } catch {
    // Phản hồi không phải JSON sẽ được xử lý bằng HTTP status bên dưới
  }

  if (!response.ok || !payload?.success || payload.data === null) {
    const code = payload?.error?.code ?? `HTTP_${response.status}`
    const message =
      payload?.error?.message ??
      `Yêu cầu thất bại (${response.status} ${response.statusText || 'Unknown error'})`
    throw new ApiError(response.status, code, message)
  }

  return payload.data
}
