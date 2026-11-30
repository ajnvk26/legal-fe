import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getConsultationUnread } from './consultation-api'
import { subscribeChatActivity } from './chat-storage'

export function useConsultationUnread(projectId: string) {
  const queryClient = useQueryClient()
  const unread = useQuery({
    queryKey: ['consultation-unread', projectId],
    queryFn: () => getConsultationUnread(projectId),
  })

  useEffect(() => subscribeChatActivity(() => {
    void queryClient.invalidateQueries({ queryKey: ['consultation-unread', projectId] })
    void queryClient.invalidateQueries({ queryKey: ['consultation-topics', projectId] })
  }), [projectId, queryClient])

  return unread
}
