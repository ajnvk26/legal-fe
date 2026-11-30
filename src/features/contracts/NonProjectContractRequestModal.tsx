import { useState } from 'react'
import type { FormEvent } from 'react'
import { Modal } from '../../components/Modal'

type Props = { onClose: () => void; onSubmitted: () => void }

export function NonProjectContractRequestModal({ onClose, onSubmitted }: Props) {
  const [form, setForm] = useState({ packageName: '', startDate: '', endDate: '', value: '', provider: '', summary: '' })
  const [pics, setPics] = useState<string[]>([])
  const [picOpen, setPicOpen] = useState(false)
  const [error, setError] = useState('')
  const update = (key: keyof typeof form, value: string) => setForm(current => ({ ...current, [key]: value }))
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (form.endDate < form.startDate) { setError('Target selesai pekerjaan harus setelah target mulai pekerjaan.'); return }
    if (!pics.length) { setError('Pilih minimal satu PIC yang terlibat dalam kontrak.'); return }
    setError('')
    onSubmitted()
  }
  return <Modal title="Ajukan Kontrak Non-Proyek" onClose={onClose}>
    <form className="contract-request-form" onSubmit={submit}>
      <label>Nama paket pengadaan *<input required value={form.packageName} onChange={event => update('packageName', event.target.value)} placeholder="Contoh: Pengadaan perangkat kerja" /></label>
      <div className="contract-request-grid">
        <label>Target mulai pekerjaan *<input required type="date" value={form.startDate} onChange={event => update('startDate', event.target.value)} /></label>
        <label>Target selesai pekerjaan *<input required type="date" value={form.endDate} min={form.startDate || undefined} onChange={event => update('endDate', event.target.value)} /></label>
      </div>
      <label>Nilai pengadaan *<input required type="number" min="0" step="0.01" value={form.value} onChange={event => update('value', event.target.value)} placeholder="Masukkan nilai pengadaan" /></label>
      <label>Penyedia jasa *<input required value={form.provider} onChange={event => update('provider', event.target.value)} placeholder="Nama perusahaan penyedia" /></label>
      <label>PIC penyusunan dan pembahasan *<span className="multi-select"><button type="button" className="multi-select-trigger" onClick={() => setPicOpen(value => !value)} aria-expanded={picOpen}><span className="multi-select-values">{pics.length ? pics.map(value => <span className="multi-select-chip" key={value}>{[['legal-admin', 'Legal Admin'], ['legal-counsel', 'Legal Counsel'], ['procurement', 'Tim Procurement'], ['unit-kerja', 'Perwakilan Unit Kerja']].find(item => item[0] === value)?.[1]}<span onClick={event => { event.stopPropagation(); setPics(current => current.filter(item => item !== value)) }}>×</span></span>) : <span className="multi-select-placeholder">Pilih PIC</span>}</span><span>⌄</span></button>{picOpen && <span className="multi-select-menu">{[['legal-admin', 'Legal Admin'], ['legal-counsel', 'Legal Counsel'], ['procurement', 'Tim Procurement'], ['unit-kerja', 'Perwakilan Unit Kerja']].map(([value, label]) => <button type="button" className={`multi-select-option ${pics.includes(value) ? 'selected' : ''}`} key={value} onClick={() => setPics(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value])}>{label}{pics.includes(value) && <span>✓</span>}</button>)}</span>}</span></label>
      <label>Summary *<textarea required rows={4} value={form.summary} onChange={event => update('summary', event.target.value)} placeholder="Ringkasan kebutuhan kontrak" /></label>
      {error && <p className="modal-error" role="alert">{error}</p>}
      <div className="modal-actions"><button type="button" onClick={onClose}>Batal</button><button className="primary-button" type="submit">Ajukan Kontrak</button></div>
    </form>
  </Modal>
}
