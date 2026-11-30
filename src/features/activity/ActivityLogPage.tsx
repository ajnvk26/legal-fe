import { useEffect, useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'
import { getActivityLogs, type ActivityLog, type ActivityLogQuery } from './activity-api'

const column = createColumnHelper<ActivityLog>()
export function ActivityLogPage() {
  const [rows, setRows] = useState<ActivityLog[]>([]); const [total, setTotal] = useState(0); const [loading, setLoading] = useState(true); const [query, setQuery] = useState<ActivityLogQuery>({ pageIndex: 0, pageSize: 10, sorting: [], search: '', user: '', from: '', to: '' })
  useEffect(() => { setLoading(true); void getActivityLogs(query).then(result => { setRows(result.data); setTotal(result.meta.total) }).finally(() => setLoading(false)) }, [query])
  const columns = [column.accessor('created_at', { header: 'WAKTU' }), column.accessor('user_name', { header: 'USER', cell: info => info.getValue() || 'Unknown' }), column.accessor('action', { header: 'AKSI' }), column.accessor('method', { header: 'METHOD' }), column.accessor('route', { header: 'ROUTE' }), column.accessor('status_code', { header: 'STATUS' })]
  if (loading && rows.length === 0) return <PageLoadingOverlay />
  return <><div className="page-title-row"><div><p className="eyebrow">MASTER / LOG ACTIVITY</p><h1>Log Activity</h1><p className="subheading">Riwayat aktivitas pengguna dalam aplikasi.</p></div></div><div className="activity-filters"><label>User<input placeholder="Nama user atau ID" value={query.user} onChange={event => setQuery(current => ({ ...current, user: event.target.value, pageIndex: 0 }))} /></label><label>Dari<input type="date" value={query.from} onChange={event => setQuery(current => ({ ...current, from: event.target.value, pageIndex: 0 }))} /></label><label>Sampai<input type="date" value={query.to} onChange={event => setQuery(current => ({ ...current, to: event.target.value, pageIndex: 0 }))} /></label></div><DataTable columns={columns} data={rows} rowCount={total} serverSide controlledState={{ pagination: { pageIndex: query.pageIndex, pageSize: query.pageSize }, sorting: query.sorting }} search={query.search} onSearchChange={search => setQuery(current => ({ ...current, search, pageIndex: 0 }))} onQueryChange={next => setQuery(current => ({ ...current, ...next }))} searchPlaceholder="Cari aktivitas..." emptyMessage="Belum ada aktivitas." /></>
}
