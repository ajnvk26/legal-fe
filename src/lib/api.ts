export type ApiResponse<T> = {
  data: T
}

export type ApiHealth = {
  status: 'ok'
  service: string
}

export async function getApiHealth(): Promise<ApiHealth> {
  const response = await fetch('/api/v1/health')

  if (!response.ok) {
    throw new Error('API tidak dapat dihubungi')
  }

  const payload: ApiResponse<ApiHealth> = await response.json()
  return payload.data
}
