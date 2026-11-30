import { createColumnHelper } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { DataTable } from '../../components/DataTable'
import { ContractTypeBadge } from '../../components/ContractTypeBadge'
import { dateSortValue } from './ProjectsTable'
import '../../styles/table-filters.css'

export type NonProjectContract = {
  id: string
  number: string
  title: string
  party: string
  type: string
  date: string
  status: string
  packageName?: string
  startDate?: string
  endDate?: string
  procurementValue?: number
  summary?: string
}

type Props = {
  data: NonProjectContract[]
  search: string
  onSearchChange: (value: string) => void
  onContractClick: (contract: NonProjectContract) => void
}

const statusColors: Record<string, string> = {
  'Review Internal': 'badge-info',
  'Menunggu Approval': 'badge-warning',
  Aktif: 'badge-success',
  Draft: 'badge-neutral',
  Berjalan: 'badge-warning',
  Selesai: 'badge-success',
}

const column = createColumnHelper<NonProjectContract>()
const columns = [
  column.accessor('title', {
    header: 'JUDUL KONTRAK',
    cell: info => <div className="project-table-name"><strong>{info.getValue()}</strong><span>{info.row.original.number}</span></div>,
  }),
  column.accessor('number', { header: 'NOMOR KONTRAK' }),
  column.accessor('party', { header: 'PIHAK' }),
  column.accessor('type', { header: 'JENIS', cell: info => <ContractTypeBadge type={info.getValue()} /> }),
  column.accessor('date', {
    header: 'TANGGAL DIAJUKAN',
    sortingFn: (a, b) => dateSortValue(a.original.date) - dateSortValue(b.original.date),
  }),
  column.accessor('status', {
    header: 'STATUS',
    cell: info => <span className={`badge ${statusColors[info.getValue()] ?? 'badge-neutral'}`}>{info.getValue()}</span>,
  }),
]

export function NonProjectContractsTable({ data, search, onSearchChange, onContractClick }: Props) {
  const [type, setType] = useState('')
  const [year, setYear] = useState('')
  const types = [...new Set(data.map(contract => contract.type))].sort((a, b) => a.localeCompare(b, 'id'))
  const years = [...new Set(data.map(contract => contract.date.split(' ').at(-1) ?? ''))].filter(Boolean).sort().reverse()
  const filteredData = useMemo(() => data.filter(contract =>
    (!type || contract.type === type) && (!year || contract.date.split(' ').at(-1) === year),
  ), [data, type, year])

  return <>
    <div className="project-filters">
      <label>Jenis Kontrak
        <select value={type} onChange={event => setType(event.target.value)}>
          <option value="">Semua jenis</option>
          {types.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label>Tahun Pengajuan
        <select value={year} onChange={event => setYear(event.target.value)}>
          <option value="">Semua tahun</option>
          {years.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {(type || year) && <button type="button" onClick={() => { setType(''); setYear('') }}>Reset filter</button>}
    </div>
    <DataTable
      columns={columns}
      data={filteredData}
      rowCount={filteredData.length}
      search={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari nomor, judul, atau pihak..."
      emptyMessage="Tidak ada kontrak yang sesuai dengan pencarian dan filter."
      onRowClick={onContractClick}
    />
  </>
}
