import { useState } from 'react'
import type { FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { uploadPermitDocument, updatePermitDocument, type PermitUploadProgress } from './permit-documents-api'
import { FileLink } from '../../components/FileLink'
import { showAppGrowl } from '../../components/AppGrowl'

function inputDate(value?: string) { if (!value) return ''; if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value; const [day, month, year] = value.split(' '); return `${year}-${String(['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}` }

export function PermitRenewalModal({ permitId, permitName, documentId, existing, onClose, onSubmitted }: { permitId: string; permitName: string; documentId?: string; existing?: { name: string; start: string; end: string; status: string; url?: string }; onClose: () => void; onSubmitted: () => void }) {
  const [start, setStart] = useState(inputDate(existing?.start)); const [end, setEnd] = useState(inputDate(existing?.end)); const [status, setStatus] = useState(existing?.status === 'Final' ? 'Final' : 'Draft'); const [file, setFile] = useState<File | null>(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [progress, setProgress] = useState<PermitUploadProgress | null>(null); const [confirmOpen, setConfirmOpen] = useState(false)
  function saveDocument() {
    setConfirmOpen(false); setBusy(true); setError('')
    const save = file ? uploadPermitDocument(permitId, { name: `${permitName} - Perpanjangan`, validFrom: start, validUntil: end, status, file }, setProgress) : updatePermitDocument(documentId ?? permitId, { validFrom: start, validUntil: end, status })
    void save.then(onSubmitted).catch(exception => { const message = exception instanceof Error ? exception.message : 'Pembaruan gagal.'; setBusy(false); setError(message); showAppGrowl(message, 'error') })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file && !existing) { setError('Pilih file PDF terlebih dahulu.'); return }
    if (end < start) { setError('Tanggal selesai harus setelah tanggal berlaku.'); return }
    if (status === 'Final') { setConfirmOpen(true); return }
    saveDocument()
  }
  return <><Modal title="Perpanjangan" onClose={onClose} busy={busy}><form className="contract-request-form" onSubmit={submit}>
    <label>Tanggal berlaku mulai *<input required type="date" value={start} onChange={event => setStart(event.target.value)} /></label>
    <label>Tanggal selesai *<input required type="date" min={start || undefined} value={end} onChange={event => setEnd(event.target.value)} /></label>
    <label>Status *<select value={status} onChange={event => setStatus(event.target.value)}><option>Draft</option><option>Final</option></select></label>
    {existing && <div className="current-permit-document"><span>Dokumen saat ini: <strong>{existing.name}</strong></span>{existing.url && <FileLink className="permit-history-view" url={existing.url} name={existing.name} mimeType="application/pdf"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-label="Lihat dokumen"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg></FileLink>}</div>}
    <label>{existing ? 'Ganti Dokumen PDF (opsional)' : 'Upload PDF *'}<input required={!existing} type="file" accept="application/pdf,.pdf" onChange={event => setFile(event.target.files?.[0] ?? null)} /></label>
    {progress && <div className="document-upload-progress"><div className="document-upload-status"><span>{progress.phase === 'saving' ? 'Menyimpan ke S3...' : 'Mengunggah...'}</span><strong>{progress.percent}%</strong></div><progress max="100" value={progress.percent} /></div>}
    {error && <p className="modal-error">{error}</p>}
    <div className="modal-actions"><button type="button" onClick={onClose} disabled={busy}>Batal</button><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Menyimpan...' : 'Submit'}</button></div>
  </form></Modal>{confirmOpen && <Modal title="Konfirmasi Finalisasi" onClose={() => setConfirmOpen(false)}><div className="modal-confirmation"><p>Dokumen yang difinalkan akan dirilis dan dapat diakses oleh semua Pegawai serta menggantikan dokumen yang lama.</p><div className="modal-actions"><button type="button" onClick={() => setConfirmOpen(false)}>Batal</button><button className="primary-button" type="button" onClick={saveDocument}>Lanjutkan</button></div></div></Modal>}</>
}
