import { useState } from 'react'
import type { FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { uploadPermitDocument, type PermitUploadProgress } from './permit-documents-api'
import type { Permit } from './PermitsTable'
import { showAppGrowl } from '../../components/AppGrowl'

function displayDate(value: string) { const [year, month, day] = value.split('-'); return `${day} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(month) - 1]} ${year}` }

export function PermitDocumentModal({ onClose, onSubmitted }: { onClose: () => void; onSubmitted: (permit: Permit) => void }) {
  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<PermitUploadProgress | null>(null)
  const [busy, setBusy] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (end < start) { setError('Tanggal selesai harus setelah tanggal berlaku.'); return }
    if (!file) { setError('Pilih file dokumen terlebih dahulu.'); return }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setError('Dokumen yang dapat diunggah hanya PDF.'); return }
    setError(''); setBusy(true); setProgress({ percent: 0, phase: 'uploading' })
    const permitId = crypto.randomUUID()
    void uploadPermitDocument(permitId, { name, validFrom: start, validUntil: end, status: 'Final', file }, setProgress).then(result => onSubmitted({ id: permitId, permitId, category: result.data.name, status: 'Aktif', start: displayDate(result.data.validFrom), end: displayDate(result.data.validUntil), documentUrl: result.data.url, documentName: result.data.name })).catch(error => { setError(error.message); showAppGrowl(error.message, 'error'); setBusy(false) })
  }
  return <Modal title="Tambah Dokumen Perizinan dan Legalitas" onClose={onClose} busy={busy}>
    <form className="contract-request-form" onSubmit={submit}>
      <label>Nama Dokumen *<input required value={name} onChange={event => setName(event.target.value)} placeholder="Nama dokumen perizinan" /></label>
      <label>Tanggal Berlaku *<input required type="date" value={start} onChange={event => setStart(event.target.value)} /></label>
      <label>Tanggal Selesai *<input required type="date" min={start || undefined} value={end} onChange={event => setEnd(event.target.value)} /></label>
      <label>Upload Dokumen (PDF) *<input required type="file" accept="application/pdf,.pdf" onChange={event => setFile(event.target.files?.[0] ?? null)} /></label>
      {progress && <div className="document-upload-progress"><div className="document-upload-status"><span>{progress.phase === 'saving' ? 'Menyimpan dokumen ke S3...' : 'Mengunggah dokumen...'}</span><strong>{progress.percent}%</strong></div><progress max="100" value={progress.percent} /></div>}
      {error && <p className="modal-error" role="alert">{error}</p>}
      <div className="modal-actions"><button type="button" onClick={onClose} disabled={busy}>Batal</button><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Mengunggah...' : 'Upload'}</button></div>
    </form>
  </Modal>
}
