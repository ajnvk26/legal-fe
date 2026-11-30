import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { dateSortValue } from '../contracts/ProjectsTable'
import { FileLink } from '../../components/FileLink'

export type Permit = { id: string; category: string; status: string; start: string; end: string; documentUrl?: string; documentName?: string; permitId?: string; uploadedAt?: string; updatedAt?: string; uploadedBy?: string; createdBy?: string; updatedBy?: string }
type Props = { data: Permit[]; search: string; onSearchChange: (value: string) => void; onRowClick: (permit: Permit) => void; onRenew: (permit: Permit) => void }
const column = createColumnHelper<Permit>()
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export function remainingDays(value: string) {
  const [day, month, year] = value.split(' ')
  const end = Date.UTC(Number(year), months.indexOf(month), Number(day))
  const today = new Date()
  const current = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.ceil((end - current) / 86400000)
}
function remainingClass(days: number) {
  if (days < 0) return 'badge-danger'
  if (days <= 90) return 'badge-orange'
  if (days <= 180) return 'badge-warning'
  return 'badge-success'
}
function getColumns(onRenew: (permit: Permit) => void) { return [
  column.accessor('category', { header: 'KATEGORI PERIZINAN', cell: info => <strong>{info.getValue()}</strong> }),
  column.accessor('status', { header: 'STATUS', cell: info => <span className={`badge ${info.getValue() === 'Aktif' ? 'badge-success' : info.getValue() === 'Dalam Proses Perpanjangan' ? 'badge-warning' : 'badge-success'}`}>{info.getValue()}</span> }),
  column.accessor('start', { header: 'MULAI', sortingFn: (a, b) => dateSortValue(a.original.start) - dateSortValue(b.original.start) }),
  column.accessor('end', { header: 'SELESAI', sortingFn: (a, b) => dateSortValue(a.original.end) - dateSortValue(b.original.end) }),
  column.display({ id: 'remaining', header: 'SISA HARI', enableSorting: false, cell: info => { const days = remainingDays(info.row.original.end); return <span className={`badge ${remainingClass(days)}`}>{days} hari</span> } }),
  column.display({ id: 'document', header: 'DOKUMEN', enableSorting: false, cell: info => info.row.original.documentUrl ? <FileLink className="permit-document-view" url={info.row.original.documentUrl} name={info.row.original.documentName ?? 'Dokumen perizinan.pdf'} mimeType="application/pdf"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg></FileLink> : <span>—</span> }),
  column.display({ id: 'renew', header: 'AKSI', enableSorting: false, cell: info => <button className="permit-renew-button" type="button" onClick={event => { event.stopPropagation(); onRenew(info.row.original) }}>Perpanjang</button> }),
  ] }
export function PermitsTable({ data, search, onSearchChange, onRowClick, onRenew }: Props) {
  return <DataTable columns={getColumns(onRenew)} data={data} rowCount={data.length} search={search} onSearchChange={onSearchChange} searchPlaceholder="Cari kategori perizinan..." onRowClick={onRowClick} emptyMessage="Tidak ada perizinan yang sesuai." />
}
