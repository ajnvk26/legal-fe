export function UnreadCount({ count }: { count: number }) {
  if (count <= 0) return null
  return <span className="unread-count" role="status" aria-label={`${count} pesan belum dibaca`}>{count > 99 ? '99+' : count}</span>
}
