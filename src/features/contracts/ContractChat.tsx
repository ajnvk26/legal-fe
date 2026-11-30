import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { loadMessages, saveMessage, localChatUserId, markMessagesRead, subscribeChatActivity } from './chat-storage'
import type { ChatAttachment, ContractMessage } from './chat-storage'
import './contract-chat.css'
import { FileLink, isPdfFile } from '../../components/FileLink'
import { formatUserDateTime } from '../../lib/date-time'
import { chatMessageText } from './chat-message-text'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'

const currentUserId = localChatUserId
const maxAttachmentSize = 50 * 1024 * 1024
const emptyMessages: ContractMessage[] = []

function Attachment({ attachment }: { attachment: ChatAttachment }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (attachment.deletedAt) { setUrl(''); return }
    if (!attachment.blob) { setUrl(attachment.url ?? ''); return }
    const objectUrl = URL.createObjectURL(attachment.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [attachment.blob, attachment.url, attachment.deletedAt])
  if (attachment.deletedAt) return <div className="chat-attachment"><strong>{attachment.name}</strong><small>File telah dihapus</small></div>
  const isImage = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(attachment.type)
  return <FileLink className="chat-attachment" url={url || undefined} name={attachment.name} mimeType={attachment.type}>
    {isImage && url && <img src={url} alt={attachment.name} loading="lazy" />}
    <span><strong>{attachment.name}</strong><small>{(attachment.size / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} KB · {isPdfFile(attachment.name, attachment.type) ? 'Lihat PDF' : 'Unduh'}</small></span>
  </FileLink>
}

type ContractChatProps = {
  number: string
  title: string
  onBack: () => void
  backLabel?: string
  subtitle?: string
  placeholder?: string
  emptyMessage?: string
  showBack?: boolean
}

export function ContractChat({ number, title, onBack, backLabel = 'Daftar Kontrak', subtitle = number, placeholder = 'Tulis pesan atau catatan review...', emptyMessage = 'Belum ada pesan. Mulai diskusi kontrak ini.', showBack = true }: ContractChatProps) {
  const queryClient = useQueryClient()
  const messagesQuery = useQuery({
    queryKey: ['chat-messages', number],
    queryFn: () => loadMessages(number),
    staleTime: 10000,
    retry: 1,
    refetchInterval: query => query.state.status === 'error' ? 5000 : false,
    refetchOnWindowFocus: false,
  })
  const messages = messagesQuery.data ?? emptyMessages
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const loading = messagesQuery.isPending
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [readError, setReadError] = useState('')
  const [readRetry, setReadRetry] = useState(0)
  const viewportRef = useRef<HTMLDivElement>(null)
  const nearBottom = useRef(true)
  const previousLastMessageId = useRef<string | undefined>(undefined)
  const initialScrollDone = useRef(false)
  const pendingId = useRef(crypto.randomUUID())

  useEffect(() => {
    let active = true
    if (document.visibilityState === 'visible' && document.hasFocus()) {
      void markMessagesRead(messages).then(() => {
        if (active) setReadError('')
      }).catch(() => {
        if (active) setReadError('Status baca belum dapat diperbarui.')
      })
    }
    return () => { active = false }
  }, [messages, readRetry])

  useEffect(() => {
    const refresh = (event?: Event) => {
      void queryClient.invalidateQueries({ queryKey: ['chat-messages', number] })
      if (event?.type === 'focus') setReadRetry(value => value + 1)
    }
    const unsubscribe = subscribeChatActivity(refresh)
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        refresh()
        setReadRetry(value => value + 1)
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => { unsubscribe(); document.removeEventListener('visibilitychange', onVisible) }
  }, [number, queryClient])

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || loading) return
    const lastMessage = messages.at(-1)
    const hasNewLastMessage = lastMessage?.id !== previousLastMessageId.current
    if (!initialScrollDone.current || (hasNewLastMessage && (nearBottom.current || lastMessage?.senderId === currentUserId))) {
      viewport.scrollTop = viewport.scrollHeight
      nearBottom.current = true
    }
    initialScrollDone.current = true
    previousLastMessageId.current = lastMessage?.id
  }, [messages, loading])

  async function send(event: FormEvent<HTMLFormElement> | KeyboardEvent) {
    event.preventDefault()
    if (sending || loading || (!text.trim() && files.length === 0)) return
    const message: ContractMessage = {
      id: pendingId.current, roomId: number, senderId: currentUserId, senderName: 'Legal Admin',
      text: text.trim(), createdAt: new Date().toISOString(), receivedAt: null, readAt: null,
      attachments: files.map(file => ({ id: crypto.randomUUID(), name: file.name, type: file.type, size: file.size, blob: file })),
    }
    setSending(true)
    setError('')
    try {
      const saved = await saveMessage(message)
      await queryClient.cancelQueries({ queryKey: ['chat-messages', number] })
      queryClient.setQueryData<ContractMessage[]>(['chat-messages', number], current =>
        [...(current ?? []).filter(item => item.id !== saved.id), saved]
          .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)),
      )
      setText('')
      setFiles([])
      pendingId.current = crypto.randomUUID()
    } catch {
      setError('Pesan belum tersimpan ke server. Periksa koneksi lalu coba kirim lagi.')
    } finally { setSending(false) }
  }

  return <section className="contract-chat" aria-label={`Chat ${title}`}>
    {loading && <PageLoadingOverlay />}
    <header className="contract-chat-header">{showBack && <button type="button" onClick={onBack}>← {backLabel}</button>}<div><h2>{title}</h2><p>{subtitle}</p></div></header>
    <div ref={viewportRef} className="contract-chat-messages" role="log" aria-label={`Pesan ${title}`} aria-live="polite" aria-busy={loading} onScroll={event => {
      const viewport = event.currentTarget
      nearBottom.current = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 80
    }} onLoadCapture={() => {
      if (nearBottom.current && viewportRef.current) viewportRef.current.scrollTop = viewportRef.current.scrollHeight
    }}>
      {loading ? <p className="detail-empty">Memuat percakapan...</p> : !messagesQuery.isError && messages.length === 0 && <p className="detail-empty">{emptyMessage}</p>}
      {messages.map(message => {
        const outgoing = message.senderId === currentUserId
        return <article key={message.id} className={`chat-message ${outgoing ? 'outgoing' : 'incoming'}`}>
          <div className="chat-bubble"><strong className="chat-sender">{outgoing ? 'Anda' : message.senderName}</strong>
            {message.text && <p>{chatMessageText(message)}</p>}
            {message.attachments.map(attachment => <Attachment key={attachment.id} attachment={attachment} />)}
            <div className="chat-message-meta"><time dateTime={message.createdAt}>{formatUserDateTime(message.createdAt)}</time>
              {outgoing && <span className={message.readAt ? 'chat-read' : ''} title={message.readAt ? `Dibaca ${formatUserDateTime(message.readAt)}` : message.receivedAt ? `Diterima ${formatUserDateTime(message.receivedAt)}` : 'Tersimpan di server'}>{message.readAt ? `✓✓ Dibaca ${formatUserDateTime(message.readAt)}` : message.receivedAt ? `✓✓ Diterima ${formatUserDateTime(message.receivedAt)}` : '✓ Terkirim'}</span>}
            </div>
          </div>
        </article>
      })}
    </div>
    {(error || readError || messagesQuery.isError) && <div className="chat-error" role="alert">{error || readError || (messages.length > 0 ? 'Pesan terbaru belum dapat dimuat. Mencoba menghubungkan kembali...' : 'Percakapan gagal dimuat. Mencoba menghubungkan kembali...')} <button type="button" disabled={messagesQuery.isFetching} onClick={() => { void messagesQuery.refetch(); setReadRetry(value => value + 1) }}>Coba lagi</button></div>}
    <form className="contract-chat-compose" onSubmit={send}>
      {files.length > 0 && <ul className="chat-pending-files">{files.map((file, index) => <li key={`${file.name}-${index}`}><span>{file.name}</span><button type="button" disabled={sending} aria-label={`Hapus lampiran ${file.name}`} onClick={() => setFiles(current => current.filter((_, fileIndex) => fileIndex !== index))}>×</button></li>)}</ul>}
      <label htmlFor="contract-message">Pesan</label>
      <textarea id="contract-message" value={text} onChange={event => { setText(event.target.value); pendingId.current = crypto.randomUUID() }} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(event.nativeEvent) } }} disabled={sending} rows={3} maxLength={10000} placeholder={placeholder} />
      <div className="chat-compose-actions"><label className="chat-upload">＋ Lampiran<input type="file" multiple disabled={sending || loading} onChange={event => {
        const selected = Array.from(event.target.files ?? [])
        if ([...files, ...selected].reduce((total, file) => total + file.size, 0) > maxAttachmentSize) setError('Total lampiran per pesan maksimal 50 MB.')
        else { setFiles(current => [...current, ...selected]); pendingId.current = crypto.randomUUID(); setError('') }
        event.target.value = ''
      }} /></label><button className="primary-button" type="submit" disabled={loading || sending || (!text.trim() && files.length === 0)}>{sending ? 'Menyimpan...' : 'Kirim'}</button></div>
    </form>
  </section>
}
