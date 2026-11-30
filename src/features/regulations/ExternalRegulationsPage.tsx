import { useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { DataTable } from '../../components/DataTable'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'
import { Modal } from '../../components/Modal'
import { showAppGrowl } from '../../components/AppGrowl'
import { getExternalRegulations, syncExternalRegulations, type ExternalRegulation } from './external-regulations-api'

const column = createColumnHelper<ExternalRegulation>()
const sources = [
  { category: 'Umum', reference: 'Peraturan.go.id', url: 'https://www.peraturan.go.id/all' },
  { category: 'Konstruksi', reference: 'JDIH Kementerian PU', url: 'https://jdih.pu.go.id/' },
  { category: 'Konstruksi', reference: 'Database Peraturan BPK', url: 'https://peraturan.bpk.go.id/' },
  { category: 'Konsultan/Pengadaan', reference: 'JDIH LKPP', url: 'https://jdih.lkpp.go.id/regulation/peraturan-lkpp' },
  { category: 'Perikanan', reference: 'JDIH KKP', url: 'https://jdih.kkp.go.id/Homedev/PeraturanAll' },
  { category: 'Perikanan', reference: 'Database Peraturan BPK', url: 'https://peraturan.bpk.go.id/' },
]

export function ExternalRegulationsPage({ rows, onRowsChange, loading }: { rows: ExternalRegulation[]; onRowsChange: (rows: ExternalRegulation[]) => void; loading?: boolean }) {
  const [search, setSearch] = useState(''); const [syncing, setSyncing] = useState(false); const [sector, setSector] = useState('Semua'); const [sourceOpen, setSourceOpen] = useState(false)
  const columns = [column.accessor('number', { header: 'NOMOR', cell: info => info.getValue() || '-' }), column.accessor('sector', { header: 'BIDANG', cell: info => info.getValue() || 'Umum' }), column.accessor('type', { header: 'JENIS', cell: info => info.getValue() || 'Peraturan' }), column.accessor('title', { header: 'JUDUL', cell: info => <strong>{info.getValue()}</strong> }), column.accessor('issued_at', { header: 'TANGGAL RILIS', cell: info => info.getValue() || '-' }), column.accessor('status', { header: 'STATUS', cell: info => info.getValue() || '-' }), column.display({ id: 'source', header: 'SUMBER', enableSorting: false, cell: info => <a className="external-source-link" href={info.row.original.source_url} target="_blank" rel="noreferrer">Lihat sumber</a> })]
  const sync = async () => { setSyncing(true); try { const result = await syncExternalRegulations(); onRowsChange(await getExternalRegulations()); showAppGrowl(`${result.imported} regulasi berhasil disinkronkan.`) } catch { showAppGrowl('Sumber data eksternal gagal diproses.', 'error') } finally { setSyncing(false) } }
  if (loading) return <PageLoadingOverlay />
  const filteredRows = sector === 'Semua' ? rows : rows.filter(row => (row.sector || 'Umum') === sector)
  const sectors = ['Semua', 'Konstruksi', 'Konsultan/Pengadaan', 'Perikanan', 'Umum']
  return <><div className="page-title-row"><div><p className="eyebrow">LEGAL / REGULASI EKSTERNAL</p><h1>Regulasi Eksternal</h1><p className="subheading">Sinkron: peraturan.go.id, JDIH PU, JDIH LKPP, JDIH KKP, dan Database Peraturan BPK</p><p className="subheading">Sinkronisasi otomatis: setiap Minggu pukul 19.00 WIB (Asia/Jakarta).</p></div><div className="page-title-actions"><button className="secondary-button" type="button" onClick={() => setSourceOpen(true)}>Sumber</button><button className="primary-button" type="button" onClick={() => void sync()} disabled={syncing}>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Sumber Resmi'}</button></div></div><div className="regulation-sector-filters" role="group" aria-label="Filter bidang regulasi">{sectors.map(item => <button key={item} type="button" className={sector === item ? 'active' : ''} onClick={() => setSector(item)}>{item}</button>)}</div><DataTable columns={columns} data={filteredRows} rowCount={filteredRows.length} search={search} onSearchChange={setSearch} searchPlaceholder="Cari regulasi..." emptyMessage="Belum ada regulasi pada bidang ini." />{sourceOpen && <Modal title="Sumber Regulasi Eksternal" onClose={() => setSourceOpen(false)}><div className="source-table-wrap"><table className="source-table"><thead><tr><th>Kategori</th><th>Referensi</th><th>URL Dokumen</th></tr></thead><tbody>{sources.map(source => <tr key={`${source.category}-${source.reference}`}><td>{source.category}</td><td>{source.reference}</td><td><a className="external-source-link" href={source.url} target="_blank" rel="noreferrer">{source.url}</a></td></tr>)}</tbody></table></div></Modal>}</>
}
