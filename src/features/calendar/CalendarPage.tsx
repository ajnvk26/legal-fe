import { useMemo, useState } from 'react'

const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export function CalendarPage() {
  const today = new Date()
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const days = useMemo(() => {
    const firstDay = (new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay() + 6) % 7
    const total = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const previousTotal = new Date(cursor.getFullYear(), cursor.getMonth(), 0).getDate()
    return Array.from({ length: Math.ceil((firstDay + total) / 7) * 7 }, (_, index) => {
      const value = index - firstDay + 1
      if (value < 1) return { day: previousTotal + value, outside: true }
      if (value > total) return { day: value - total, outside: true }
      return { day: value, outside: false }
    })
  }, [cursor])
  const isToday = (day: number) => day === today.getDate() && cursor.getMonth() === today.getMonth() && cursor.getFullYear() === today.getFullYear()
  return <div className="calendar-page">
    <div className="page-title-row"><div><p className="eyebrow">AGENDA</p><h1>Calendar</h1><p className="subheading">Jadwal dan tenggat pekerjaan legal</p></div><button className="primary-button" type="button" onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}>Hari ini</button></div>
    <section className="panel calendar-panel">
      <div className="calendar-toolbar"><button type="button" onClick={() => setCursor(value => new Date(value.getFullYear(), value.getMonth() - 1, 1))} aria-label="Bulan sebelumnya">‹</button><h2>{monthNames[cursor.getMonth()]} {cursor.getFullYear()}</h2><button type="button" onClick={() => setCursor(value => new Date(value.getFullYear(), value.getMonth() + 1, 1))} aria-label="Bulan berikutnya">›</button></div>
      <div className="calendar-grid calendar-weekdays">{dayNames.map(day => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid calendar-days">{days.map((item, index) => <div className={`calendar-day ${item.outside ? 'outside' : ''} ${!item.outside && isToday(item.day) ? 'today' : ''}`} key={`${item.day}-${index}`}><span>{item.day}</span>{!item.outside && item.day === 27 && <i className="calendar-event blue" title="Review kontrak vendor" />}{!item.outside && item.day === 29 && <i className="calendar-event violet" title="Legal Opinion" />}</div>)}</div>
    </section>
  </div>
}
