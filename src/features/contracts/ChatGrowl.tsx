import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { localChatUserId, subscribeNewMessages, startChatPolling } from './chat-storage'
import type { ChatNotice } from './chat-storage'
import './chat-growl.css'
import { chatMessageText } from './chat-message-text'

function Growl({ notice, dismiss, open }: { notice: ChatNotice; dismiss: (id: string) => void; open: () => void }) {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => dismiss(notice.id), 8000)
    return () => window.clearTimeout(timer)
  }, [paused, notice.id, dismiss])
  return <article className="chat-growl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}>
    <div className="chat-growl-top"><strong>Pesan baru · {notice.senderName}</strong><button type="button" aria-label="Tutup notifikasi chat" onClick={() => dismiss(notice.id)}>×</button></div>
    <p className="chat-growl-room">{notice.roomId}</p>
    <p className="chat-growl-preview">{chatMessageText(notice) || `${notice.attachmentCount} lampiran baru`}</p>
    <button className="chat-growl-open" type="button" onClick={open}>Buka chat →</button>
  </article>
}

export function ChatGrowl() {
  const [notices, setNotices] = useState<ChatNotice[]>([])
  const seen = useRef(new Set<string>())
  const navigate = useNavigate()
  useEffect(() => startChatPolling(), [])
  useEffect(() => subscribeNewMessages(notice => {
    if (notice.senderId === localChatUserId || seen.current.has(notice.id)) return
    seen.current.add(notice.id)
    if (seen.current.size > 500) seen.current.delete(seen.current.values().next().value!)
    setNotices(current => [...current, notice].slice(-4))
  }), [])

  function dismiss(id: string) { setNotices(current => current.filter(notice => notice.id !== id)) }

  return <aside className="chat-growl-stack" aria-label="Notifikasi pesan baru" aria-live="polite" aria-relevant="additions">
    {notices.map(notice => <Growl key={notice.id} notice={notice} dismiss={dismiss} open={() => {
      const [scope, contractId] = notice.roomId.split('/')
      if (scope === 'non-proyek') navigate(`/kontrak/non-proyek/${encodeURIComponent(contractId)}`)
      else navigate(`/kontrak/proyek/${encodeURIComponent(scope)}?chat=${encodeURIComponent(notice.roomId)}`)
      dismiss(notice.id)
    }} />)}
  </aside>
}
