import type { SortingState } from '@tanstack/react-table'

export type ConsultationTopic = {
  id: string
  projectId: string
  roomId: string
  title: string
  createdBy: string
  createdAt: string
  messageCount: number
  unreadCount: number
  lastActivity: string | null
}

export type TopicQuery = { pageIndex: number; pageSize: number; sorting: SortingState; search: string }

async function request<T>(projectId: string, suffix = '', init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/v1/projects/${encodeURIComponent(projectId)}/consultation-topics${suffix}`, {
    ...init, headers: { Accept: 'application/json', ...init?.headers },
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.errors ? Object.values(body.errors).flat().join(' ') : body?.message ?? 'Layanan konsultasi tidak dapat dihubungi.')
  return body
}

export function getTopics(projectId: string, query: TopicQuery) {
  const sort = query.sorting[0]
  const params = new URLSearchParams({
    page: String(query.pageIndex + 1), per_page: String(query.pageSize), search: query.search,
    sort: sort?.id ?? 'createdAt', direction: sort ? (sort.desc ? 'desc' : 'asc') : 'desc',
  })
  return request<{ data: ConsultationTopic[]; meta: { total: number } }>(projectId, `?${params}`)
}

export function getTopicForRoom(projectId: string, room: string) {
  return request<{ data: ConsultationTopic }>(projectId, `/resolve?${new URLSearchParams({ room })}`)
}

export function getConsultationUnread(projectId: string) {
  return request<{ data: { unreadCount: number } }>(projectId, '/unread')
}

export function createTopic(projectId: string, input: { id: string; title: string; legacy?: boolean }) {
  return request<{ data: ConsultationTopic }>(projectId, '', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  })
}
