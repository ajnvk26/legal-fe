import { useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { Modal } from '../../components/Modal'
import { showAppGrowl } from '../../components/AppGrowl'
import { deleteLegalOpinion } from './legal-opinions-api'
import type { LegalOpinionQuery } from './legal-opinions-api'

export type LegalOpinionEvidence = { name: string; mime?: string; size?: number; uploaded_by?: string; uploaded_at?: string }
export type LegalOpinionTransaction = { id: string; category: string; unit: string; description: string; priority: 'Tinggi' | 'Sedang' | 'Rendah'; status: 'Open' | 'Proses' | 'Selesai'; evidence?: LegalOpinionEvidence[] }

const column = createColumnHelper<LegalOpinionTransaction>()
const columns = [
  column.accessor('category', { header: 'KATEGORI', enableSorting: true }),
  column.accessor('unit', { header: 'UNIT KERJA', enableSorting: true }),
  column.accessor('description', { header: 'DESKRIPSI', enableSorting: true }),
  column.accessor('priority', { header: 'PRIORITAS', enableSorting: true, cell: info => <span className={`badge ${info.getValue() === 'Tinggi' ? 'badge-danger' : info.getValue() === 'Sedang' ? 'badge-warning' : 'badge-success'}`}>{info.getValue()}</span> }),
  column.accessor('status', { header: 'STATUS', enableSorting: true, cell: info => <span className={`badge ${info.getValue() === 'Open' ? 'badge-info' : info.getValue() === 'Proses' ? 'badge-warning' : 'badge-success'}`}>{info.getValue()}</span> }),
]

export function LegalOpinionTable({ data, total = data.length, query, onQueryChange, search, onSearchChange, onRowClick, onDeleted }: { data: LegalOpinionTransaction[]; total?: number; query?: LegalOpinionQuery; onQueryChange?: (query: LegalOpinionQuery) => void; search: string; onSearchChange: (value: string) => void; onRowClick?: (row: LegalOpinionTransaction) => void; onDeleted: (id: string) => void }) {
  const [target, setTarget] = useState<LegalOpinionTransaction | null>(null)
  const actionColumns = [...columns, column.display({ id: 'actions', header: 'AKSI', enableSorting: false, cell: info => <button type="button" className="table-action-button danger" onClick={event => { event.stopPropagation(); setTarget(info.row.original) }}>Hapus</button> })]
  return <>{<DataTable columns={actionColumns} data={data} rowCount={total} {...(query ? { serverSide: true, controlledState: { pagination: { pageIndex: query.pageIndex, pageSize: query.pageSize }, sorting: query.sorting }, onQueryChange: next => onQueryChange?.({ ...query, ...next }) } : {})} search={search} onSearchChange={onSearchChange} onRowClick={onRowClick} searchPlaceholder="Cari transaksi legal opinion..." emptyMessage="Belum ada transaksi legal opinion." />}{target && <Modal title="Hapus Legal Opinion" onClose={() => setTarget(null)}><div className="modal-confirmation"><p>Legal Opinion <strong>{target.category}</strong> akan disembunyikan dari daftar. Data tetap tersimpan sebagai arsip.</p><div className="modal-actions"><button type="button" onClick={() => setTarget(null)}>Batal</button><button type="button" className="table-action-button danger" onClick={() => void deleteLegalOpinion(target.id).then(() => { onDeleted(target.id); setTarget(null); showAppGrowl('Legal Opinion berhasil dihapus.') }).catch(error => showAppGrowl(error instanceof Error ? error.message : 'Legal Opinion gagal dihapus.', 'error'))}>Hapus</button></div></div></Modal>}</>
}
