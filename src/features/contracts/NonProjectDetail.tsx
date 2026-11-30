import { createColumnHelper } from '@tanstack/react-table'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DataTable } from '../../components/DataTable'
import { FileLink } from '../../components/FileLink'
import { ContractTypeBadge } from '../../components/ContractTypeBadge'
import { ContractChat } from './ContractChat'
import { subscribeChatActivity } from './chat-storage'
import { getDocuments, uploadDocument } from './non-project-documents-api'
import type { ContractDocument, DocumentQuery, DocumentUploadProgress } from './non-project-documents-api'
import type { NonProjectContract } from './NonProjectContractsTable'
import { DocumentActionModal } from './DocumentActionModal'
import type { DocumentAction } from './DocumentActionModal'
import './non-project-detail.css'
import { formatUserDateTime } from '../../lib/date-time'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'

const column = createColumnHelper<ContractDocument>()
function getColumns(onAction: (action: DocumentAction) => void) {
  return [
  column.accessor('name', { header: 'NAMA FILE', cell: info => <FileLink url={info.row.original.url} name={info.getValue()} mimeType={info.row.original.mimeType} className="contract-document-link" /> }),
  column.accessor('uploadedBy', { header: 'DIUNGGAH OLEH' }),
  column.accessor('uploadedAt', { header: 'WAKTU UNGGAH', cell: info => formatUserDateTime(info.getValue()) }),
  column.display({
    id: 'actions', header: 'AKSI', enableSorting: false, size: 100,
    cell: info => <div className="document-row-actions">
      <button type="button" className="document-delete-action" title="Hapus dokumen" aria-label={`Hapus ${info.row.original.name}`} onClick={() => onAction({ kind: 'delete', document: info.row.original })}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></svg>
      </button>
      <button type="button" className={info.row.original.details ? 'document-details-action saved' : 'document-details-action'} title={info.row.original.details ? 'Lihat atau ubah informasi kontrak' : 'Isi informasi kontrak'} aria-label={`Informasi kontrak ${info.row.original.name}`} onClick={() => onAction({ kind: 'details', document: info.row.original })}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
      </button>
    </div>,
  }),
]
}
const emptyDocuments: ContractDocument[] = []

export function NonProjectDetail({ contract }: { contract: NonProjectContract }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState<DocumentQuery>({ pageIndex: 0, pageSize: 10, sorting: [], search: '' })
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [action, setAction] = useState<DocumentAction | null>(null)
  const [actionSuccess, setActionSuccess] = useState('')
  const [progress, setProgress] = useState<DocumentUploadProgress | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const uploadId = useRef(crypto.randomUUID())
  const documents = useQuery({ queryKey: ['non-project-documents', contract.id, query], queryFn: () => getDocuments(contract.id, query), placeholderData: keepPreviousData, staleTime: 15000 })
  const procurementValue = contract.procurementValue === undefined ? '—' : `Rp ${contract.procurementValue.toLocaleString('id-ID')}`
  const upload = useMutation({
    mutationFn: ({ id, selected }: { id: string; selected: File }) => uploadDocument(contract.id, id, selected, setProgress),
    onMutate: () => {
      setProgress({ percent: 0, phase: 'uploading' })
      setSuccess('')
      setError('')
    },
    onSuccess: result => {
      setProgress({ percent: 100, phase: 'processing' })
      setFile(null)
      if (fileInput.current) fileInput.current.value = ''
      uploadId.current = crypto.randomUUID()
      setSuccess(`Dokumen '${result.data.name}' berhasil diunggah dan dicatat di diskusi.`)
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['non-project-documents', contract.id] }),
        queryClient.invalidateQueries({ queryKey: ['chat-messages', `non-proyek/${contract.id}`] }),
      ])
    },
  })

  useEffect(() => subscribeChatActivity(() => {
    void queryClient.invalidateQueries({ queryKey: ['non-project-documents', contract.id] })
  }), [contract.id, queryClient])

  useEffect(() => {
    if (!documents.data || documents.isPlaceholderData || documents.isFetching) return
    const lastPage = Math.max(0, Math.ceil(documents.data.meta.total / query.pageSize) - 1)
    if (query.pageIndex > lastPage) setQuery(current => ({ ...current, pageIndex: lastPage }))
  }, [documents.data, documents.isPlaceholderData, documents.isFetching, query.pageIndex, query.pageSize])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (upload.isPending) return
    if (!file) {
      fileInput.current?.click()
      return
    }
    upload.mutate({ id: uploadId.current, selected: file })
  }

  function completeAction(message: string) {
    setAction(null)
    setActionSuccess(message)
    void Promise.all([
      queryClient.invalidateQueries({ queryKey: ['non-project-documents', contract.id] }),
      queryClient.invalidateQueries({ queryKey: ['chat-messages', `non-proyek/${contract.id}`] }),
    ])
  }

  return <>
    {documents.isPending && <PageLoadingOverlay />}
    <Link className="non-project-back" to="/kontrak/non-proyek">← Daftar Non-Proyek</Link>
    <div className="page-title-row"><div><p className="eyebrow">{contract.number}</p><h1>{contract.title}</h1></div></div>
    <dl className="non-project-summary"><div><dt>Pihak</dt><dd>{contract.party}</dd></div><div><dt>Jenis Kontrak</dt><dd><ContractTypeBadge type={contract.type} /></dd></div><div><dt>Tanggal Pengajuan</dt><dd>{contract.date}</dd></div></dl>
    <section className="non-project-request-summary" aria-label="Informasi pengajuan kontrak">
      <h2>Informasi Pengajuan</h2>
      <dl><div><dt>Nama paket pengadaan</dt><dd>{contract.packageName ?? contract.title}</dd></div><div><dt>Target mulai pekerjaan</dt><dd>{contract.startDate ?? '—'}</dd></div><div><dt>Target selesai pekerjaan</dt><dd>{contract.endDate ?? '—'}</dd></div><div><dt>Nilai pengadaan</dt><dd>{procurementValue}</dd></div><div><dt>Penyedia jasa</dt><dd>{contract.party}</dd></div><div className="request-summary-wide"><dt>Summary</dt><dd>{contract.summary ?? '—'}</dd></div></dl>
    </section>
    <div className="non-project-detail-grid">
      <section className="non-project-documents" aria-label="File kontrak">
        <form className="contract-document-upload" onSubmit={submit}>
          <label htmlFor="contract-document-file">Upload File Kontrak</label>
          <input ref={fileInput} id="contract-document-file" type="file" accept="application/pdf,.pdf" disabled={upload.isPending} onChange={event => {
            const selected = event.target.files?.[0] ?? null
            setSuccess('')
            setProgress(null)
            upload.reset()
            if (selected && selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) { setError('Dokumen yang dapat diunggah hanya PDF.'); setFile(null); event.target.value = ''; return }
            if (selected && selected.size > 50 * 1024 * 1024) { setError('Ukuran file maksimal 50 MB.'); setFile(null); event.target.value = ''; return }
            setFile(selected)
            setError('')
            uploadId.current = crypto.randomUUID()
          }} />
          <span className="upload-file-hint">Maksimal 50 MB per file.</span>
          {progress && <div className={`document-upload-progress ${upload.isError ? 'failed' : upload.isSuccess ? 'complete' : ''}`}>
            <div className="document-upload-status" role="status"><span>{upload.isError ? 'Upload gagal' : upload.isSuccess ? 'Upload berhasil' : progress.phase === 'processing' ? 'Menyimpan dokumen ke S3...' : 'Mengunggah dokumen...'}</span><strong>{progress.percent !== null ? `${progress.percent}%` : ''}</strong></div>
            <progress aria-label="Progres pengiriman dokumen" max={100} value={progress.percent ?? undefined} />
            {upload.isPending && progress.phase === 'processing' && <span className="upload-file-hint">File terkirim. Menunggu konfirmasi penyimpanan dan pencatatan diskusi.</span>}
          </div>}
          {(error || upload.isError) && <p role="alert">{error || upload.error?.message}</p>}
          <button className="primary-button" type="submit" disabled={upload.isPending}>{upload.isPending ? progress?.phase === 'processing' ? 'Menyimpan...' : 'Mengunggah...' : upload.isError ? 'Coba Upload Lagi' : 'Upload Dokumen'}</button>
          {success && <p className="upload-success" role="status">{success}</p>}
        </form>
        {documents.isError && <p className="documents-error" role="alert">{documents.error.message} <button type="button" onClick={() => { void documents.refetch() }}>Coba lagi</button></p>}
        {actionSuccess && <p className="document-action-success" role="status">{actionSuccess}</p>}
        <DataTable columns={getColumns(next => { setActionSuccess(''); setAction(next) })} data={documents.data?.data ?? emptyDocuments} rowCount={documents.data?.meta.total ?? 0} serverSide controlledState={{ pagination: { pageIndex: query.pageIndex, pageSize: query.pageSize }, sorting: query.sorting }} search={query.search} onSearchChange={value => setQuery(current => ({ ...current, search: value, pageIndex: 0 }))} onQueryChange={setQuery} searchPlaceholder="Cari nama file kontrak..." emptyMessage={documents.isPending ? 'Memuat dokumen...' : documents.isError ? 'Dokumen belum dapat dimuat.' : 'Belum ada file kontrak yang sesuai.'} />
      </section>
      <ContractChat key={contract.id} number={`non-proyek/${contract.id}`} title="Diskusi Kontrak" subtitle={contract.number} onBack={() => navigate('/kontrak/non-proyek')} showBack={false} placeholder="Tulis pesan diskusi..." emptyMessage="Belum ada diskusi. Unggah dokumen atau tulis pesan untuk memulai." />
    </div>
    {action && <DocumentActionModal key={`${action.kind}:${action.document.id}`} action={action} contractId={contract.id} activityName={contract.title} contractNumber={contract.number} onClose={() => setAction(null)} onComplete={completeAction} />}
  </>
}
