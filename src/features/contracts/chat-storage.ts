export type ChatAttachment = {
  id: string
  name: string
  type: string
  size: number
  blob?: Blob
  url?: string | null
  deletedAt?: string | null
}

export type ContractMessage = {
  id: string
  sequence?: number
  roomId: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
  receivedAt: string | null
  readAt: string | null
  unread?: boolean
  activity?: { type: 'document_uploaded' | 'document_deleted'; fileName: string } | null
  attachments: ChatAttachment[]
}

export type ChatNotice = Pick<ContractMessage, 'id' | 'roomId' | 'senderId' | 'senderName' | 'text' | 'createdAt' | 'activity'> & { attachmentCount: number }
export const localChatUserId = 'local-legal-admin'
const activityEvent = 'legal-chat-activity'
const newMessageEvent = 'legal-chat-new-message'

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/v1/chat/${path}`, { ...init, headers: { Accept: 'application/json', ...init?.headers } })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message ?? 'Layanan chat tidak dapat dihubungi.')
  }
  return response.json()
}

function notifyActivity() { window.dispatchEvent(new Event(activityEvent)) }
export { notifyActivity as notifyChatActivity }

export function subscribeChatActivity(refresh: () => void) {
  window.addEventListener(activityEvent, refresh)
  window.addEventListener('focus', refresh)
  return () => {
    window.removeEventListener(activityEvent, refresh)
    window.removeEventListener('focus', refresh)
  }
}

export function subscribeNewMessages(listener: (notice: ChatNotice) => void) {
  const onMessage = (event: Event) => listener((event as CustomEvent<ChatNotice>).detail)
  window.addEventListener(newMessageEvent, onMessage)
  return () => window.removeEventListener(newMessageEvent, onMessage)
}

// Sequential polling avoids overlapping requests and resumes from the last server sequence.
export function startChatPolling() {
  let stopped = false
  let cursor: number | undefined
  let readRevision: number | undefined
  let timer: ReturnType<typeof setTimeout>
  async function poll() {
    try {
      const result = await api<{ data: ContractMessage[]; cursor: number; readRevision: number }>(`updates${cursor === undefined ? '' : `?after=${cursor}`}`)
      if (stopped) return
      cursor = result.cursor
      for (const message of result.data) {
        window.dispatchEvent(new CustomEvent<ChatNotice>(newMessageEvent, { detail: { ...message, attachmentCount: message.attachments.length } }))
      }
      const readsChanged = readRevision !== undefined && result.readRevision !== readRevision
      readRevision = result.readRevision
      if (result.data.length > 0 || readsChanged) notifyActivity()
    } catch {
      // Keep the cursor so the next request can recover messages after reconnection.
    } finally {
      if (!stopped) timer = setTimeout(poll, 5000)
    }
  }
  void poll()
  return () => { stopped = true; clearTimeout(timer) }
}

export async function getUnreadCounts(roomIds: string[]): Promise<Record<string, number>> {
  const params = new URLSearchParams()
  roomIds.forEach(room => params.append('rooms[]', room))
  return (await api<{ data: Record<string, number> }>(`unread?${params}`)).data
}

export async function markMessagesRead(messages: ContractMessage[]): Promise<void> {
  const ids = messages.filter(message => message.senderId !== localChatUserId && (message.unread ?? !message.readAt)).map(message => message.id)
  for (let offset = 0; offset < ids.length; offset += 100) {
    await api('read', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: ids.slice(offset, offset + 100) }) })
  }
  if (ids.length) { notifyActivity(); window.dispatchEvent(new CustomEvent<{ rooms: string[] }>('legal-chat-read', { detail: { rooms: [...new Set(messages.filter(message => ids.includes(message.id)).map(message => message.roomId))] } })) }
}

const importing = new Map<string, Promise<void>>()

async function importBrowserMessages(roomId: string) {
  const messages: ContractMessage[] = []
  const databases = indexedDB.databases ? await indexedDB.databases() : []
  if (databases.some(database => database.name === 'legal-contract-chat')) messages.push(...await new Promise<ContractMessage[]>((resolve, reject) => {
    const request = indexedDB.open('legal-contract-chat', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const database = request.result
      const transaction = database.transaction('messages', 'readonly')
      const query = transaction.objectStore('messages').index('roomId').getAll(roomId)
      transaction.oncomplete = () => { database.close(); resolve(query.result) }
      transaction.onerror = () => { database.close(); reject(transaction.error) }
    }
  }))
  if (roomId.endsWith('/KONSULTASI')) {
    const projectCode = roomId.split('/')[0]
    const oldMessages = JSON.parse(localStorage.getItem(`legal-discussion:${projectCode}:Konsultasi`) ?? '[]') as { id: string; text: string; createdAt: string }[]
    messages.push(...oldMessages.map(message => ({ ...message, roomId, senderId: localChatUserId, senderName: 'Legal Admin', receivedAt: null, readAt: null, attachments: [] })))
  }
  // UUIDs make retries idempotent. Retain the browser archive until migration succeeds.
  for (const message of messages) await saveMessage(message)
}

export async function loadMessages(roomId: string): Promise<ContractMessage[]> {
  if (!importing.has(roomId)) importing.set(roomId, importBrowserMessages(roomId).catch(error => { importing.delete(roomId); throw error }))
  await importing.get(roomId)
  const messages: ContractMessage[] = []
  let before: number | null = null
  do {
    const params = new URLSearchParams({ room: roomId })
    if (before !== null) params.set('before', String(before))
    const result = await api<{ data: ContractMessage[]; meta: { nextBefore: number | null } }>(`messages?${params}`)
    messages.unshift(...result.data)
    before = result.meta.nextBefore
  } while (before !== null)
  return messages
}

export async function saveMessage(message: ContractMessage): Promise<ContractMessage> {
  const form = new FormData()
  form.append('id', message.id)
  form.append('room', message.roomId)
  form.append('text', message.text)
  for (const attachment of message.attachments) {
    if (attachment.blob) form.append('files[]', attachment.blob, attachment.name)
  }
  const result = await api<{ data: ContractMessage }>('messages', { method: 'POST', body: form })
  notifyActivity()
  return result.data
}
