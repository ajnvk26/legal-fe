import { useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'
import { showAppGrowl } from '../../components/AppGrowl'
import { getExternalRegulations, syncExternalRegulations, type ExternalRegulation } from './external-regulations-api'

const column = createColumnHelper<ExternalRegulation>()

export function ExternalRegulationsPage({ rows, onRowsChange, loading }: { rows: ExternalRegulation[]; onRowsChange: (rows: ExternalRegulation[]) => void; loading?: boolean }) {
  const [search, setSearch] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [sector, setSector] = useState('Semua')
  const columns = [
    column.accessor('number', { header: 'NOMOR', cell: info => info.getValue() || '-' }),
    column.accessor('sector', { header: 'BIDANG', cell: info => info.getValue() || 'Umum' }),
    column.accessor('type', { header: 'JENIS', cell: info => info.getValue() || 'Peraturan' }),
    column.accessor('title', { header: 'JUDUL', cell: info => <strong>{info.getValue()}</strong> }),
    column.accessor('issued_at', { header: 'TANGGAL RILIS', cell: info => info.getValue() || '-' }),
    column.accessor('status', { header: 'STATUS', cell: info => info.getValue() || '-' }),
    column.display({ id: 'source', header: 'SUMBER', enableSorting: false, cell: info => <a className="external-source-link" href={info.row.original.source_url} target="_blank" rel="noreferrer">Lihat sumber</a> }),
  ]
  const sync = async () => { setSyncing(true); try { const result = await syncExternalRegulations(); onRowsChange(await getExternalRegulations()); showAppGrowl(`${result.imported} regulasi berhasil disinkronkan.`) } catch { showAppGrowl('Sumber data eksternal gagal diproses.', 'error') } finally { setSyncing(false) } }
  if (loading) return <PageLoadingOverlay />
  const filteredRows = sector === 'Semua' ? rows : rows.filter(row => (row.sector || 'Umum') === sector)
  const sectors = ['Semua', 'Konstruksi', 'Konsultan/Pengadaan', 'Perikanan', 'Umum']
  return <><div className="page-title-row"><div><p className="eyebrow">LEGAL / REGULASI EKSTERNAL</p><h1>Regulasi Eksternal</h1><p className="subheading">Sinkron: peraturan.go.id, JDIH PU, JDIH LKPP, JDIH KKP, dan Database Peraturan BPK</p><p className="subheading">Konstruksi: <a className="external-source-link" href="https://jdih.pu.go.id/" target="_blank" rel="noreferrer">JDIH Kementerian PU</a></p><p className="subheading">Sinkronisasi otomatis: setiap Minggu pukul 19.00 WIB (Asia/Jakarta).</p><p className="subheading">Metadata dari sumber resmi pemerintah, dengan tautan ke dokumen asal.</p></div><button className="primary-button" type="button" onClick={() => void sync()} disabled={syncing}>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Sumber Resmi'}</button></div><div className="regulation-sector-filters" role="group" aria-label="Filter bidang regulasi">{sectors.map(item => <button key={item} type="button" className={sector === item ? 'active' : ''} onClick={() => setSector(item)}>{item}</button>)}</div><DataTable columns={columns} data={filteredRows} rowCount={filteredRows.length} search={search} onSearchChange={setSearch} searchPlaceholder="Cari regulasi..." emptyMessage="Belum ada regulasi pada bidang ini." /></>
}
