import { formatUserDateTime } from '../../lib/date-time'
import type { ContractMessage } from './chat-storage'

export function chatMessageText(message: Pick<ContractMessage, 'activity' | 'senderName' | 'createdAt' | 'text'>) {
  if (!message.activity) return message.text
  const action = message.activity.type === 'document_uploaded' ? 'baru saja upload dokumen' : 'telah menghapus file'
  return `${message.senderName} ${action} '${message.activity.fileName}' pada : ${formatUserDateTime(message.createdAt)}`
}
