import { createColumnHelper, type SortingState } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { useMemo, useState } from 'react'
import '../../styles/table-filters.css'

export type Project = {
  code: string
  unit: string
  name: string
  start: string
  end: string
  status: string
}

type ProjectsTableProps = {
  data: Project[]
  rowCount: number
  search: string
  onSearchChange: (value: string) => void
  onProjectClick: (project: Project) => void
  unreadByProject?: Record<string, number>
  onQueryChange?: (query: { pageIndex: number; pageSize: number; sorting: SortingState; search: string }) => void
}

const column = createColumnHelper<Project>()

export function dateSortValue(value: string) {
  const [day, month, year] = value.split(' ')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return Number(year) * 10000 + (months.indexOf(month) + 1) * 100 + Number(day)
}

function getColumns(unreadByProject: Record<string, number>) {
return [
  column.accessor('unit', { header: 'UNIT KERJA', enableSorting: true }),
  column.accessor('name', { header: 'PROYEK', enableSorting: true, cell: info => <div className="project-table-name"><strong>{info.getValue()}{(unreadByProject[info.row.original.code] ?? 0) > 0 && <span className="project-unread-badge">{unreadByProject[info.row.original.code] > 99 ? '99+' : unreadByProject[info.row.original.code]}</span>}</strong><span>{info.row.original.code}</span></div> }),
  column.accessor('start', { header: 'MULAI', enableSorting: true, sortingFn: (a, b) => dateSortValue(a.original.start) - dateSortValue(b.original.start) }),
  column.accessor('end', { header: 'SELESAI', enableSorting: true, sortingFn: (a, b) => dateSortValue(a.original.end) - dateSortValue(b.original.end) }),
  column.accessor('status', { header: 'STATUS PROYEK', enableSorting: true, cell: info => <span className={`badge ${info.getValue() === 'Berjalan' ? 'badge-warning' : 'badge-success'}`}>{info.getValue()}</span> }),
]
}

export function ProjectsTable({ data, search, onSearchChange, onQueryChange, onProjectClick, unreadByProject = {} }: ProjectsTableProps) {
  const [unit, setUnit] = useState('')
  const [year, setYear] = useState('')
  const units = [...new Set(data.map(project => project.unit))].sort((a, b) => a.localeCompare(b, 'id'))
  const years = [...new Set(data.map(project => project.start.split(' ').at(-1) ?? ''))].filter(Boolean).sort().reverse()
  const filteredData = useMemo(() => data.filter(project =>
    (!unit || project.unit === unit) && (!year || project.start.split(' ').at(-1) === year),
  ), [data, unit, year])

  return <>
    <div className="project-filters">
      <label>Unit Kerja
        <select value={unit} onChange={event => setUnit(event.target.value)}>
          <option value="">Semua unit kerja</option>
          {units.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label>Tahun Mulai
        <select value={year} onChange={event => setYear(event.target.value)}>
          <option value="">Semua tahun</option>
          {years.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {(unit || year) && <button type="button" onClick={() => { setUnit(''); setYear('') }}>Reset filter</button>}
    </div>
    <DataTable columns={getColumns(unreadByProject)} data={filteredData} rowCount={filteredData.length} search={search} onSearchChange={onSearchChange} searchPlaceholder="Cari unit kerja atau proyek..." onQueryChange={onQueryChange} onRowClick={onProjectClick} emptyMessage="Tidak ada proyek yang sesuai dengan pencarian dan filter." />
  </>
}
