import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { deleteDocument, saveDocumentDetails } from './non-project-documents-api'
import type { ContractDocument, DocumentDetails } from './non-project-documents-api'

export type DocumentAction = { kind: 'delete' | 'details'; document: ContractDocument }

export function DocumentActionModal({ action, contractId, activityName, contractNumber, onClose, onComplete }: {
  action: DocumentAction; contractId: string; activityName: string; contractNumber: string
  onClose: () => void; onComplete: (message: string) => void
}) {
  const [details, setDetails] = useState<DocumentDetails>(action.document.details ?? { activityName, contractNumber, startDate: '', endDate: '' })
  const remove = useMutation({
    mutationFn: () => deleteDocument(contractId, action.document.id),
    onSuccess: result => onComplete(result.data.storageCleanupPending
      ? 'Dokumen dihapus dari daftar dan dicatat di chat. Pembersihan file dari storage menunggu percobaan ulang.'
      : 'Dokumen berhasil dihapus dari storage dan dicatat di chat.'),
  })
  const save = useMutation({
    mutationFn: () => saveDocumentDetails(contractId, action.document.id, details),
    onSuccess: () => onComplete('Informasi kontrak berhasil disimpan.'),
  })
  const busy = remove.isPending || save.isPending
  function submit(event: FormEvent) { event.preventDefault(); if (!busy) save.mutate() }

  return <Modal title={action.kind === 'delete' ? 'Hapus Dokumen' : 'Informasi Kontrak'} busy={busy} onClose={onClose}>
    {action.kind === 'delete' ? <>
      <p>Hapus dokumen <strong>{action.document.name}</strong>? File akan dihapus dari daftar dan storage. Aktivitas penghapusan dicatat di chat.</p>
      {remove.isError && <p className="modal-error" role="alert">{remove.error.message}</p>}
      <div className="modal-actions"><button type="button" disabled={busy} onClick={onClose}>Batal</button><button type="button" className="danger-button" disabled={busy} onClick={() => remove.mutate()}>{busy ? 'Menghapus...' : 'Hapus Dokumen'}</button></div>
    </> : <form className="document-details-form" onSubmit={submit}>
      <label>Nama Kegiatan<input value={details.activityName} onChange={event => setDetails(current => ({ ...current, activityName: event.target.value }))} required maxLength={255} disabled={busy} /></label>
      <label>Tanggal Mulai<input type="date" value={details.startDate} onChange={event => setDetails(current => ({ ...current, startDate: event.target.value }))} required disabled={busy} /></label>
      <label>Tanggal Selesai<input type="date" value={details.endDate} min={details.startDate || undefined} onChange={event => setDetails(current => ({ ...current, endDate: event.target.value }))} required disabled={busy} /></label>
      <label>Nomor Kontrak<input value={details.contractNumber} onChange={event => setDetails(current => ({ ...current, contractNumber: event.target.value }))} required maxLength={255} disabled={busy} /></label>
      {save.isError && <p className="modal-error" role="alert">{save.error.message}</p>}
      <div className="modal-actions"><button type="button" disabled={busy} onClick={onClose}>Batal</button><button type="submit" className="primary-button" disabled={busy}>{busy ? 'Menyimpan...' : 'Submit'}</button></div>
    </form>}
  </Modal>
}
