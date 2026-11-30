import { useEffect, useState } from 'react'
import './app-growl.css'

const eventName = 'legal-app-growl'
export type GrowlType = 'success' | 'error'
export function showAppGrowl(message: string, type: GrowlType = 'success') { window.dispatchEvent(new CustomEvent(eventName, { detail: { message, type } })) }
export function AppGrowl() {
  const [growl, setGrowl] = useState<{ message: string; type: GrowlType } | null>(null)
  useEffect(() => { const handler = (event: Event) => { const detail = (event as CustomEvent<{ message: string; type: GrowlType } | string>).detail; setGrowl(typeof detail === 'string' ? { message: detail, type: 'success' } : detail); window.setTimeout(() => setGrowl(null), 5000) }; window.addEventListener(eventName, handler); return () => window.removeEventListener(eventName, handler) }, [])
  if (!growl) return null
  return <aside className={`app-growl app-growl-${growl.type}`} role="status" aria-live="polite"><strong>{growl.type === 'error' ? 'Gagal' : 'Berhasil'}</strong><span>{growl.message}</span><button type="button" aria-label="Tutup notifikasi" onClick={() => setGrowl(null)}>X</button></aside>
}
