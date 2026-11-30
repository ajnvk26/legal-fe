import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from '@tanstack/react-table'
import { useMemo, useState } from 'react'

type DataTableProps<TData> = {
  columns: ColumnDef<TData, any>[]
  data: TData[]
  rowCount: number
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder: string
  emptyMessage?: string
  pageSizeOptions?: number[]
  serverSide?: boolean
  controlledState?: { pagination: PaginationState; sorting: SortingState }
  onRowClick?: (row: TData) => void
  onQueryChange?: (query: { pageIndex: number; pageSize: number; sorting: SortingState; search: string }) => void
}

export function DataTable<TData>({
  columns,
  data,
  rowCount,
  search,
  onSearchChange,
  searchPlaceholder,
  emptyMessage = 'Data belum tersedia.',
  pageSizeOptions = [10, 25, 50],
  serverSide = false,
  controlledState,
  onRowClick,
  onQueryChange,
}: DataTableProps<TData>) {
  const [localPagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const [localSorting, setSorting] = useState<SortingState>([])
  const pagination = controlledState?.pagination ?? localPagination
  const sorting = controlledState?.sorting ?? localSorting

  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualFiltering: serverSide,
    manualPagination: serverSide,
    manualSorting: serverSide,
    rowCount: serverSide ? rowCount : undefined,
    state: { pagination, sorting, globalFilter: search },
    onPaginationChange: updater => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      setPagination(next)
      onQueryChange?.({ ...next, sorting, search })
    },
    onSortingChange: updater => {
      const next = typeof updater === 'function' ? updater(sorting) : updater
      setSorting(next)
      setPagination({ ...pagination, pageIndex: 0 })
      onQueryChange?.({ ...pagination, pageIndex: 0, sorting: next, search })
    },
  })

  const pageCount = table.getPageCount()
  const totalRows = serverSide ? rowCount : table.getFilteredRowModel().rows.length
  const firstRow = totalRows === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1
  const lastRow = Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalRows)
  const pageButtons = useMemo(() => {
    const start = Math.max(0, Math.min(pagination.pageIndex - 2, pageCount - 5))
    return Array.from({ length: Math.min(5, pageCount) }, (_, index) => start + index)
  }, [pageCount, pagination.pageIndex])

  return (
    <section className="data-table">
      <div className="data-table-toolbar">
        <label className="data-table-search"><span aria-hidden="true">âŒ•</span><input aria-label="Cari data tabel" placeholder={searchPlaceholder} value={search} onChange={event => { onSearchChange(event.target.value); setPagination(current => ({ ...current, pageIndex: 0 })); onQueryChange?.({ ...pagination, pageIndex: 0, sorting, search: event.target.value }) }} /></label>
        <div className="data-table-toolbar-end"><span className="data-table-total">{totalRows.toLocaleString('id-ID')} data</span><label className="data-table-size">Baris <select aria-label="Jumlah baris per halaman" value={pagination.pageSize} onChange={event => table.setPageSize(Number(event.target.value))}>{pageSizeOptions.map(size => <option key={size} value={size}>{size}</option>)}</select></label></div>
      </div>
      <div className="data-table-scroll"><table><thead>{table.getHeaderGroups().map(group => <tr key={group.id}>{group.headers.map(header => <th key={header.id} style={{ width: header.getSize() }}><button className={`data-table-heading ${header.column.getCanSort() ? 'sortable' : ''}`} onClick={header.column.getToggleSortingHandler()} type="button" disabled={!header.column.getCanSort()}>{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getCanSort() && <span className="sort-indicator">{{ asc: 'â†‘', desc: '↓' }[header.column.getIsSorted() as string] ?? 'â†•'}</span>}</button></th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.length ? table.getRowModel().rows.map(row => <tr key={row.id} className={onRowClick ? 'clickable-row' : undefined} onClick={() => onRowClick?.(row.original)} tabIndex={onRowClick ? 0 : undefined} onKeyDown={event => { if (onRowClick && event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onRowClick(row.original) } }}>{row.getVisibleCells().map(cell => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>) : <tr><td className="data-table-empty" colSpan={columns.length}>{emptyMessage}</td></tr>}</tbody></table></div>
      <div className="data-table-footer"><span>Menampilkan {firstRow}â€“{lastRow} dari {totalRows.toLocaleString('id-ID')} data</span><div className="data-table-pages"><button aria-label="Halaman sebelumnya" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} type="button">Ã¢â‚¬Â¹</button>{pageButtons.map(page => <button aria-current={page === pagination.pageIndex ? 'page' : undefined} className={page === pagination.pageIndex ? 'current' : ''} key={page} onClick={() => table.setPageIndex(page)} type="button">{page + 1}</button>)}<button aria-label="Halaman selanjutnya" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} type="button">Ã¢â‚¬Âº</button></div></div>
    </section>
  )
}
