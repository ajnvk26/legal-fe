function timestampDate(value: string): Date | null {
  let timestamp = value.trim().replace(' ', 'T')
  if (!/^\d{4}-\d{2}-\d{2}T/.test(timestamp)) return null
  // Older API responses used SQL timestamps. Their timezone-less values were stored in UTC.
  if (/[+-]\d{2}$/.test(timestamp)) timestamp += ':00'
  else if (/[+-]\d{4}$/.test(timestamp)) timestamp = timestamp.slice(0, -2) + ':' + timestamp.slice(-2)
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp)) timestamp += 'Z'
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatUserDateTime(value: string | null, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone): string {
  const date = value ? timestampDate(value) : null
  if (!date) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
    hourCycle: 'h23', timeZoneName: 'short', timeZone,
  }).format(date)
}

export function formatUserDate(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}
