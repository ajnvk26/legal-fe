import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import './sidebar.css'
import './styles/badges.css'
import { ProjectsTable, type Project } from './features/contracts/ProjectsTable'
import { NonProjectContractsTable } from './features/contracts/NonProjectContractsTable'
import { ProjectDetail } from './features/contracts/ProjectDetail'
import { ChatGrowl } from './features/contracts/ChatGrowl'
import { NonProjectDetail } from './features/contracts/NonProjectDetail'
import { formatUserDate } from './lib/date-time'
import { NonProjectContractRequestModal } from './features/contracts/NonProjectContractRequestModal'
import { PermitsTable, remainingDays, type Permit } from './features/permits/PermitsTable'
import { PermitDetail } from './features/permits/PermitDetail'
import './features/permits/permits.css'
import { PermitDocumentModal } from './features/permits/PermitDocumentModal'
import { AppGrowl, showAppGrowl } from './components/AppGrowl'
import { getPermitDocuments } from './features/permits/permit-documents-list-api'
import { PageLoadingOverlay } from './components/PageLoadingOverlay'
import { LegalOpinionTable, type LegalOpinionTransaction } from './features/legal-opinion/LegalOpinionTable'
import { CategoryLOPage, defaultLegalOpinionCategories, type Category } from './features/legal-opinion/CategoryLOPage'
import { LegalOpinionRequestModal } from './features/legal-opinion/LegalOpinionRequestModal'
import { getLegalOpinionCategories } from './features/legal-opinion/legal-opinion-categories-api'
import { getLegalOpinions, getLegalOpinionsPage, type LegalOpinionQuery } from './features/legal-opinion/legal-opinions-api'
import { RegulationPage } from './features/regulations/RegulationPage'
import { getRegulations, type Regulation } from './features/regulations/regulations-api'
import { SKPage } from './features/sk/SKPage'
import { getCompanySKs, type CompanySK } from './features/sk/sk-api'
import { CalendarPage } from './features/calendar/CalendarPage'
import { LegalOpinionDetail } from './features/legal-opinion/LegalOpinionDetail'
import { ActivityLogPage } from './features/activity/ActivityLogPage'
import { ExternalRegulationsPage } from './features/regulations/ExternalRegulationsPage'
import { getExternalRegulations, type ExternalRegulation } from './features/regulations/external-regulations-api'
import { RolesPermissionsPage } from './features/roles/RolesPermissionsPage'
import { getRolesPermissions, type Permission, type Role } from './features/roles/roles-permissions-api'

type Page = 'Calendar' | 'Dashboard' | 'Proyek' | 'Non-Proyek' | 'Legal Opinion' | 'Perizinan dan Legalitas' | 'SK' | 'Regulasi / SK' | 'Regulasi Eksternal' | 'Master Regulasi / SK' | 'Template Kontrak' | 'Kategori Kontrak' | 'Kategori LO' | 'Log Activity' | 'Role & Permission'

const navigation: { label: Page; icon: string }[] = [
  { label: 'Calendar', icon: 'C' },
  { label: 'Dashboard', icon: 'D' },
  { label: 'Legal Opinion', icon: 'L' },
  { label: 'Perizinan dan Legalitas', icon: 'P' },
  { label: 'SK', icon: 'R' },
  { label: 'Regulasi Eksternal', icon: 'R' },
]
function NavIcon({ name }: { name: string }) { return <svg className="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{name === 'D' ? <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></> : name === 'C' ? <><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" strokeLinecap="round"/></> : name === 'P' ? <><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></> : name === 'R' ? <><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></> : <><path d="M5 7h14M5 12h14M5 17h14"/><circle cx="8" cy="7" r="1" fill="currentColor"/><circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="8" cy="17" r="1" fill="currentColor"/></>}</svg> }
function greetingForCurrentTime() { const hour = new Date().getHours(); return hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam' }

const projects: Project[] = [
  { code: 'PRJ-024', unit: 'Divisi Konstruksi', name: 'Pembangunan Jembatan Sungai Kayan', start: '12 Jan 2026', end: '30 Des 2026', status: 'Berjalan' },
  { code: 'PRJ-021', unit: 'Divisi Konsultansi', name: 'Konsultansi Perencanaan Jalan Lingkar', start: '03 Feb 2026', end: '15 Agu 2026', status: 'Berjalan' },
  { code: 'PRJ-018', unit: 'Divisi Konstruksi', name: 'Rehabilitasi Dermaga Perikanan', start: '21 Mar 2026', end: '20 Jan 2027', status: 'Berjalan' },
  { code: 'PRJ-015', unit: 'Divisi Konsultansi', name: 'Supervisi Bendungan Tahap II', start: '10 Jul 2025', end: '10 Mei 2026', status: 'Selesai' },
]

const nonProjectContracts = [
  { id: 'NP-042', number: 'AGR/PROC/2026/042', title: 'Pengadaan perangkat kerja dan lisensi', party: 'PT Solusi Digital Nusantara', type: 'Pengadaan', date: '18 Nov 2026', status: 'Review Internal', packageName: 'Pengadaan perangkat kerja dan lisensi', startDate: '2026-12-01', endDate: '2027-02-28', procurementValue: 850000000, summary: 'Pengadaan perangkat kerja dan lisensi untuk mendukung operasional perusahaan.' },
  { id: 'NP-039', number: 'AGR/PROC/2026/039', title: 'Pengadaan perlengkapan keselamatan kerja', party: 'CV Mitra Karya Sejahtera', type: 'Pengadaan', date: '14 Nov 2026', status: 'Menunggu Approval', packageName: 'Pengadaan perlengkapan keselamatan kerja', startDate: '2026-12-05', endDate: '2027-01-31', procurementValue: 275000000, summary: 'Pemenuhan perlengkapan keselamatan kerja bagi unit operasional.' },
  { id: 'NP-031', number: 'AGR/OPS/2026/031', title: 'Sewa kendaraan operasional', party: 'PT Armada Bersama', type: 'Sewa', date: '10 Nov 2026', status: 'Aktif', packageName: 'Sewa kendaraan operasional', startDate: '2026-12-01', endDate: '2027-11-30', procurementValue: 420000000, summary: 'Sewa kendaraan untuk mendukung kegiatan operasional perusahaan.' },
  { id: 'NP-028', number: 'AGR/GEN/2026/028', title: 'Perjanjian kerahasiaan informasi', party: 'PT Konsultan Rekayasa', type: 'NDA', date: '06 Nov 2026', status: 'Draft', packageName: 'Perjanjian kerahasiaan informasi', startDate: '2026-11-20', endDate: '2028-11-19', procurementValue: 0, summary: 'Perjanjian kerahasiaan informasi dalam kerja sama konsultansi.' },
]
function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  useEffect(() => {
    if (!profileOpen) return
    const closeOnOutside = (event: MouseEvent) => { if (!(event.target as Element).closest('.profile-menu-wrap')) setProfileOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setProfileOpen(false) }
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => { document.removeEventListener('mousedown', closeOnOutside); document.removeEventListener('keydown', closeOnEscape) }
  }, [profileOpen])
  const location = useLocation()
  const navigate = useNavigate()
  const isProjectRoute = location.pathname.startsWith('/kontrak/proyek')
  const isCalendarRoute = location.pathname.startsWith('/calendar')
  const isRegulationRoute = location.pathname === '/regulasi-sk'
  const isSKRoute = location.pathname === '/sk'
  const isExternalRegulationRoute = location.pathname === '/regulasi-eksternal'
  const isNonProjectRoute = location.pathname.startsWith('/kontrak/non-proyek')
  const isPermitRoute = location.pathname.startsWith('/perizinan')
  const isLegalOpinionRoute = location.pathname.startsWith('/legal-opinion')
  const isMasterRoute = location.pathname.startsWith('/master/')
  const projectCode = location.pathname.split('/')[3]
  const selectedProject = projects.find(project => project.code === projectCode)
  const nonProjectId = location.pathname.split('/')[3]
  const selectedNonProject = nonProjectContracts.find(contract => contract.id === nonProjectId)
  const legalOpinionId = location.pathname.split('/')[2]
  const permitId = location.pathname.split('/')[2]
  const active = isCalendarRoute ? 'Calendar' : isExternalRegulationRoute ? 'Regulasi Eksternal' : isRegulationRoute ? 'Regulasi / SK' : isProjectRoute ? 'Proyek' : isNonProjectRoute ? 'Non-Proyek' : isPermitRoute ? 'Perizinan dan Legalitas' : isLegalOpinionRoute ? 'Legal Opinion' : isMasterRoute ? (location.pathname.includes('log-activity') ? 'Log Activity' : location.pathname.includes('role-permission') ? 'Role & Permission' : location.pathname.includes('kategori-lo') ? 'Kategori LO' : location.pathname.includes('kategori-kontrak') ? 'Kategori Kontrak' : location.pathname.includes('regulasi-sk') ? 'Master Regulasi / SK' : 'Template Kontrak') : activePage
  function setActive(page: Page) {
    setActivePage(page)
    if (page === 'SK') { navigate('/sk'); return }
    navigate(page === 'Calendar' ? '/calendar' : page === 'Regulasi Eksternal' ? '/regulasi-eksternal' : page === 'Regulasi / SK' ? '/regulasi-sk' : page === 'Proyek' ? '/kontrak/proyek' : page === 'Non-Proyek' ? '/kontrak/non-proyek' : page === 'Perizinan dan Legalitas' ? '/perizinan' : page === 'Legal Opinion' ? '/legal-opinion' : page === 'Kategori LO' ? '/master/kategori-lo' : page === 'Kategori Kontrak' ? '/master/kategori-kontrak' : page === 'Master Regulasi / SK' ? '/master/regulasi-sk' : page === 'Log Activity' ? '/master/log-activity' : page === 'Role & Permission' ? '/master/role-permission' : page === 'Template Kontrak' ? '/master/template-kontrak' : '/')
  }
  const [contractsExpanded, setContractsExpanded] = useState(true)
  const [masterExpanded, setMasterExpanded] = useState(true)
  const [projectSearch, setProjectSearch] = useState('')
  const [contractSearch, setContractSearch] = useState('')
  const [legalOpinionTransactions, setLegalOpinionTransactions] = useState<LegalOpinionTransaction[]>([])
  const [legalOpinionTotal, setLegalOpinionTotal] = useState(0)
  const [legalOpinionQuery, setLegalOpinionQuery] = useState<LegalOpinionQuery>({ pageIndex: 0, pageSize: 10, sorting: [], search: '' })
  const [legalOpinionModalOpen, setLegalOpinionModalOpen] = useState(false)
  const [legalOpinionCategories, setLegalOpinionCategories] = useState<Category[]>(defaultLegalOpinionCategories)
  const [categoryLoading, setCategoryLoading] = useState(true)
  const [regulations, setRegulations] = useState<Regulation[]>([])
  const [companySKs, setCompanySKs] = useState<CompanySK[]>([])
  const [regulationLoading, setRegulationLoading] = useState(true)
  const [externalRegulations, setExternalRegulations] = useState<ExternalRegulation[]>([])
  const [externalRegulationLoading, setExternalRegulationLoading] = useState(true)
  const [roles, setRoles] = useState<Role[]>([]); const [permissions, setPermissions] = useState<Permission[]>([]); const [rolesLoading, setRolesLoading] = useState(true)
  useEffect(() => { void getLegalOpinionCategories().then(setLegalOpinionCategories).catch(error => showAppGrowl(error instanceof Error ? error.message : 'Kategori LO gagal dimuat.', 'error')).finally(() => setCategoryLoading(false)) }, [])
  useEffect(() => { void getLegalOpinionsPage(legalOpinionQuery).then(result => { setLegalOpinionTransactions(result.data); setLegalOpinionTotal(result.meta.total) }).catch(error => showAppGrowl(error instanceof Error ? error.message : 'Legal opinion gagal dimuat.', 'error')) }, [legalOpinionQuery])
  useEffect(() => { void getRegulations().then(setRegulations).catch(error => showAppGrowl(error instanceof Error ? error.message : 'Regulasi / SK gagal dimuat.', 'error')).finally(() => setRegulationLoading(false)) }, [])
  useEffect(() => { void getCompanySKs().then(setCompanySKs).catch(error => showAppGrowl(error instanceof Error ? error.message : 'SK gagal dimuat.', 'error')) }, [])
  useEffect(() => { void getExternalRegulations().then(setExternalRegulations).catch(() => showAppGrowl('Sumber data eksternal gagal diproses.', 'error')).finally(() => setExternalRegulationLoading(false)) }, [])
  const loadRolesPermissions = async () => { try { const result = await getRolesPermissions(); setRoles(result.roles); setPermissions(result.permissions) } catch (error) { showAppGrowl(error instanceof Error ? error.message : 'Role dan permission gagal dimuat.', 'error') } finally { setRolesLoading(false) } }
  useEffect(() => { void loadRolesPermissions() }, [])
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [permitFilter, setPermitFilter] = useState<'all' | '180' | '90' | 'overdue'>('all')
  const [permitRows, setPermitRows] = useState<Permit[]>([])
  const [permitLoading, setPermitLoading] = useState(true)
  useEffect(() => { void getPermitDocuments().then(rows => setPermitRows(rows)).catch(error => showAppGrowl(error instanceof Error ? error.message : 'Data perizinan gagal dimuat.', 'error')).finally(() => setPermitLoading(false)) }, [])
  const permitForDetail = permitRows.find(permit => permit.id === permitId)
  const [permitDocumentModalOpen, setPermitDocumentModalOpen] = useState(false)
  const isContractPage = active === 'Proyek' || active === 'Non-Proyek'
  const isMasterPage = active === 'Template Kontrak' || active === 'Kategori Kontrak' || active === 'Kategori LO' || active === 'Master Regulasi / SK' || active === 'Log Activity' || active === 'Role & Permission'
  const selectedLegalOpinion = legalOpinionTransactions.find(opinion => opinion.id === legalOpinionId)

  return (
    <main className="app-shell">
      <ChatGrowl />
      <AppGrowl />
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <Link className="brand" to="/" aria-label="Legal Desk"><span className="brand-mark"><img src="/legal-scale.svg" alt="Legal" /></span><span>Legal<span className="brand-light"> Desk</span></span></Link>
        <button className="sidebar-toggle" type="button" onClick={() => setSidebarCollapsed(value => !value)} aria-label={sidebarCollapsed ? 'Perbesar sidebar' : 'Minimize sidebar'}>{sidebarCollapsed ? '>' : '<'}</button>
        <p className="nav-caption">MENU UTAMA</p>
        <nav aria-label="Navigasi utama">
          {navigation.slice(0, 2).map(item => <button className={`nav-item ${active === item.label ? 'active' : ''}`} key={item.label} onClick={() => setActive(item.label)} type="button"><span className="nav-icon"><NavIcon name={item.icon} /></span><span className="nav-label">{item.label}</span></button>)}
          <button className={`nav-item ${isContractPage ? 'active' : ''}`} onClick={() => setContractsExpanded(value => !value)} type="button" aria-expanded={contractsExpanded}><span className="nav-icon"><NavIcon name="K" /></span><span className="nav-label">Kontrak</span><span className={`chevron ${contractsExpanded ? 'open' : ''}`}>v</span></button>
          {contractsExpanded && <div className="subnav"><button className={`subnav-item ${active === 'Proyek' ? 'selected' : ''}`} onClick={() => setActive('Proyek')} type="button"><span className="subnav-dot" />Proyek</button><button className={`subnav-item ${active === 'Non-Proyek' ? 'selected' : ''}`} onClick={() => setActive('Non-Proyek')} type="button"><span className="subnav-dot" />Non-Proyek</button></div>}
          {navigation.slice(2).map(item => <button className={`nav-item ${active === item.label ? 'active' : ''} ${item.label === 'Regulasi / SK' ? 'regulation-nav' : ''}`} key={item.label} onClick={() => setActive(item.label)} type="button"><span className="nav-icon"><NavIcon name={item.icon} /></span><span className="nav-label">{item.label}</span></button>)}
          <button className={`nav-item ${isMasterPage ? 'active' : ''}`} onClick={() => setMasterExpanded(value => !value)} type="button" aria-expanded={masterExpanded}>
            <span className="nav-icon"><NavIcon name="M" /></span><span className="nav-label">Master</span><span className={`chevron ${masterExpanded ? 'open' : ''}`}>v</span>
          </button>
          {masterExpanded && <div className="subnav">
            <button className={`subnav-item ${active === 'Template Kontrak' ? 'selected' : ''}`} onClick={() => setActive('Template Kontrak')} type="button"><span className="subnav-dot" />Template Kontrak</button>
            <button className={`subnav-item ${active === 'Kategori Kontrak' ? 'selected' : ''}`} onClick={() => setActive('Kategori Kontrak')} type="button"><span className="subnav-dot" />Kategori Kontrak</button>
            <button className={`subnav-item ${active === 'Kategori LO' ? 'selected' : ''}`} onClick={() => setActive('Kategori LO')} type="button"><span className="subnav-dot" />Kategori LO</button>
            <button className={`subnav-item ${active === 'Master Regulasi / SK' ? 'selected' : ''}`} onClick={() => setActive('Master Regulasi / SK')} type="button"><span className="subnav-dot" />Regulasi / SK</button>
            <button className={`subnav-item ${active === 'Log Activity' ? 'selected' : ''}`} onClick={() => setActive('Log Activity')} type="button"><span className="subnav-dot" />Log Activity</button>
            <button className={`subnav-item ${active === 'Role & Permission' ? 'selected' : ''}`} onClick={() => setActive('Role & Permission')} type="button"><span className="subnav-dot" />Role &amp; Permission</button>
          </div>}
        </nav>
      </aside>
      <section className="workspace">
        <header className="topbar"><div className="breadcrumb">Legal Management <span>/</span> {isContractPage ? <>Kontrak <span>/</span> {active}</> : isMasterPage ? <>Master <span>/</span> {active}</> : active}</div><div className="topbar-right"><span className="today">{formatUserDate()}</span><button className="icon-button" type="button" aria-label="Notifikasi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg></button><div className="profile-menu-wrap"><button className="icon-button" type="button" aria-label="Profil pengguna" aria-expanded={profileOpen} onClick={() => setProfileOpen(value => !value)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.2 3.2-5 7-5s6.3 1.8 7 5" /></svg></button>{profileOpen && <div className="profile-menu"><strong>Legal Admin</strong><small>Administrator</small><button type="button" onClick={() => { setProfileOpen(false); showAppGrowl('Sesi logout akan diproses setelah autentikasi diaktifkan.') }}>Log out</button></div>}</div></div></header>
        <div className="page-content">
          {isCalendarRoute ? <CalendarPage /> : isLegalOpinionRoute && legalOpinionId ? selectedLegalOpinion ? <LegalOpinionDetail key={selectedLegalOpinion.id} opinion={selectedLegalOpinion} /> : <PageLoadingOverlay /> : isNonProjectRoute && nonProjectId ? selectedNonProject ? <NonProjectDetail key={selectedNonProject.id} contract={selectedNonProject} /> : <><h1>Kontrak tidak ditemukan</h1><Link to="/kontrak/non-proyek">Kembali ke daftar Non-Proyek</Link></> : isProjectRoute && projectCode ? selectedProject ? <ProjectDetail key={selectedProject.code} project={selectedProject} /> : <><h1>Proyek tidak ditemukan</h1><Link to="/kontrak/proyek">Kembali ke daftar proyek</Link></> : isPermitRoute && permitId ? permitLoading ? <PageLoadingOverlay /> : permitForDetail ? <PermitDetail key={permitForDetail.id} permit={permitForDetail} onStatusChanged={(id, status) => setPermitRows(rows => rows.map(row => row.id === id ? { ...row, status } : row))} /> : <><h1>Perizinan tidak ditemukan</h1><Link to="/perizinan">Kembali ke daftar Perizinan dan Legalitas</Link></> : active === 'Proyek' ? <>
            <div className="page-title-row"><div><p className="eyebrow">KONTRAK / PROYEK</p><h1>Kontrak Proyek</h1></div></div>
            <div className="metric-grid non-project-metrics">
              <article className="metric-card">
                <div className="metric-top"><span>Total Proyek</span><span className="metric-icon blue" /></div>
                <strong>{projects.length}</strong>
              </article>
              <article className="metric-card">
                <div className="metric-top"><span>Berjalan</span><span className="metric-icon amber" /></div>
                <strong>{projects.filter(project => project.status === 'Berjalan').length}</strong>
              </article>
              <article className="metric-card">
                <div className="metric-top"><span>Selesai</span><span className="metric-icon green" /></div>
                <strong>{projects.filter(project => project.status === 'Selesai').length}</strong>
              </article>
            </div>
            <ProjectsTable data={projects} rowCount={projects.length} search={projectSearch} onSearchChange={setProjectSearch} onProjectClick={project => navigate(`/kontrak/proyek/${project.code}`)} />
          </> : active === 'Non-Proyek' ? <>
            <div className="page-title-row"><div><p className="eyebrow">KONTRAK / NON-PROYEK</p><h1>Kontrak Non-Proyek</h1></div><button className="primary-button" type="button" onClick={() => { setRequestSuccess(false); setRequestModalOpen(true) }}>+ Ajukan Kontrak</button></div>
            {requestSuccess && <p className="request-success" role="status">Pengajuan kontrak berhasil dicatat sebagai draft.</p>}
            <div className="metric-grid non-project-metrics">
              <article className="metric-card">
                <div className="metric-top"><span>Total kontrak</span><span className="metric-icon blue" /></div>
                <strong>{nonProjectContracts.length}</strong>
              </article>
              <article className="metric-card">
                <div className="metric-top"><span>Dalam proses</span><span className="metric-icon amber" /></div>
                <strong>{nonProjectContracts.filter(contract => contract.status !== 'Aktif').length}</strong>
              </article>
              <article className="metric-card">
                <div className="metric-top"><span>Aktif</span><span className="metric-icon green" /></div>
                <strong>{nonProjectContracts.filter(contract => contract.status === 'Aktif').length}</strong>
              </article>
            </div>
            <NonProjectContractsTable data={nonProjectContracts} search={contractSearch} onSearchChange={setContractSearch} onContractClick={contract => navigate(`/kontrak/non-proyek/${contract.id}`)} />
          </> : isSKRoute ? <SKPage rows={companySKs} onRowsChange={setCompanySKs} types={regulations} /> : active === 'Regulasi Eksternal' ? <ExternalRegulationsPage rows={externalRegulations} onRowsChange={setExternalRegulations} loading={externalRegulationLoading} />
           : active === 'Regulasi / SK' ? <><div className="page-title-row"><div><p className="eyebrow">LEGAL</p><h1>SK</h1></div></div><div className="panel"><p className="subheading">Daftar SK perusahaan.</p></div>
          </> : active === 'Legal Opinion' ? <>
            <div className="page-title-row"><div><p className="eyebrow">LEGAL</p><h1>Legal Opinion</h1></div><button className="primary-button" type="button" onClick={() => setLegalOpinionModalOpen(true)}>+ Ajukan Legal Opinion</button></div>
            <div className="metric-grid legal-opinion-metrics"><article className="metric-card legal-breakdown-card"><div className="metric-top"><span>Jumlah Legal Opinion</span><span className="metric-icon blue" /></div><strong>{legalOpinionTotal}</strong></article><article className="metric-card legal-breakdown-card"><div className="metric-top"><span>Prioritas</span><span className="metric-icon amber" /></div><div className="breakdown-list"><span><i className="breakdown-dot danger" />Tinggi <b>{legalOpinionTransactions.filter(item => item.priority === 'Tinggi').length}</b></span><span><i className="breakdown-dot warning" />Sedang <b>{legalOpinionTransactions.filter(item => item.priority === 'Sedang').length}</b></span><span><i className="breakdown-dot success" />Rendah <b>{legalOpinionTransactions.filter(item => item.priority === 'Rendah').length}</b></span></div></article><article className="metric-card legal-breakdown-card"><div className="metric-top"><span>Status</span><span className="metric-icon violet" /></div><div className="breakdown-list"><span><i className="breakdown-dot info" />Open <b>{legalOpinionTransactions.filter(item => item.status === 'Open').length}</b></span><span><i className="breakdown-dot warning" />Proses <b>{legalOpinionTransactions.filter(item => item.status === 'Proses').length}</b></span><span><i className="breakdown-dot success" />Selesai <b>{legalOpinionTransactions.filter(item => item.status === 'Selesai').length}</b></span></div></article></div>
            <LegalOpinionTable data={legalOpinionTransactions} total={legalOpinionTotal} query={legalOpinionQuery} onQueryChange={setLegalOpinionQuery} search={legalOpinionQuery.search} onSearchChange={search => { setLegalOpinionQuery(query => ({ ...query, search, pageIndex: 0 })) }} onRowClick={row => navigate(`/legal-opinion/${row.id}`)} onDeleted={id => { setLegalOpinionTransactions(rows => rows.filter(row => row.id !== id)); setLegalOpinionTotal(total => Math.max(0, total - 1)) }} />
          </> : active === 'Perizinan dan Legalitas' ? <>
            <div className="page-title-row"><div><p className="eyebrow">LEGALITAS / PERIZINAN</p><h1>Perizinan dan Legalitas</h1></div><button className="primary-button" type="button" onClick={() => setPermitDocumentModalOpen(true)}>+ Tambah</button></div>
            <div className="metric-grid permit-metrics">
              <button type="button" className={`metric-card metric-card-button ${permitFilter === 'all' ? 'selected' : ''}`} onClick={() => setPermitFilter('all')}><span className="metric-top"><span>Total Dokumen</span><span className="metric-icon blue" /></span><strong>{permitRows.length}</strong></button>
              <button type="button" className={`metric-card metric-card-button ${permitFilter === '180' ? 'selected' : ''}`} onClick={() => setPermitFilter('180')}><span className="metric-top"><span>Tenggat Waktu 90-180 Hari</span><span className="metric-icon amber" /></span><strong>{permitRows.filter(permit => { const days = remainingDays(permit.end); return days > 90 && days <= 180 }).length}</strong></button>
              <button type="button" className={`metric-card metric-card-button ${permitFilter === '90' ? 'selected' : ''}`} onClick={() => setPermitFilter('90')}><span className="metric-top"><span>Tenggat Waktu &lt;90 Hari</span><span className="metric-icon orange" /></span><strong>{permitRows.filter(permit => { const days = remainingDays(permit.end); return days >= 0 && days <= 90 }).length}</strong></button>
              <button type="button" className={`metric-card metric-card-button ${permitFilter === 'overdue' ? 'selected' : ''}`} onClick={() => setPermitFilter('overdue')}><span className="metric-top"><span>Lewat Tenggat Waktu</span><span className="metric-icon red" /></span><strong>{permitRows.filter(permit => remainingDays(permit.end) < 0).length}</strong></button>
            </div>
            <PermitsTable data={permitRows.filter(permit => permitFilter === 'all' || (permitFilter === 'overdue' ? remainingDays(permit.end) < 0 : permitFilter === '90' ? remainingDays(permit.end) >= 0 && remainingDays(permit.end) <= 90 : remainingDays(permit.end) > 90 && remainingDays(permit.end) <= 180))} search={projectSearch} onSearchChange={setProjectSearch} onRowClick={permit => navigate(`/perizinan/${permit.id}`)} onRenew={permit => navigate(`/perizinan/${permit.id}`)} />
          </> : isMasterPage ? <>
            {active === 'Kategori LO' && <div className="page-title-row"><h1>Master</h1></div>}
            {active === 'Log Activity' ? <ActivityLogPage /> : active === 'Role & Permission' ? rolesLoading ? <PageLoadingOverlay /> : <RolesPermissionsPage roles={roles} permissions={permissions} onChanged={loadRolesPermissions} /> : active === 'Kategori LO' ? categoryLoading ? <PageLoadingOverlay /> : <CategoryLOPage rows={legalOpinionCategories} onRowsChange={setLegalOpinionCategories} /> : active === 'Master Regulasi / SK' ? regulationLoading ? <PageLoadingOverlay /> : <RegulationPage rows={regulations} onRowsChange={setRegulations} /> : <div className="panel"><p className="subheading">{active === 'Template Kontrak' ? 'Belum ada template kontrak.' : 'Belum ada kategori kontrak.'}</p></div>}
          </> : <>
            <div className="greeting-row"><div><p className="eyebrow">LEGAL MANAGEMENT SYSTEM</p><h1>{greetingForCurrentTime()}, Tim Legal</h1></div><button className="primary-button" type="button">+ Buat Permintaan</button></div>
            <div className="metric-grid"><article className="metric-card"><div className="metric-top"><span>Total Kontrak Aktif</span><span className="metric-icon blue" /></div><strong>128</strong><div className="metric-note"><span className="trend">+12%</span> dari bulan lalu</div></article><article className="metric-card"><div className="metric-top"><span>Menunggu Review</span><span className="metric-icon amber" /></div><strong>14</strong><div className="metric-note">Perlu ditindaklanjuti</div></article><article className="metric-card"><div className="metric-top"><span>Legal Opinion</span><span className="metric-icon violet" /></div><strong>8</strong><div className="metric-note">3 permintaan baru</div></article><article className="metric-card"><div className="metric-top"><span>Izin Aktif</span><span className="metric-icon green" /></div><strong>36</strong><div className="metric-note"><span className="warning">2 segera berakhir</span></div></article></div>
            <div className="content-grid"><section className="panel work-panel"><div className="panel-heading"><div><h2>Perlu Perhatian</h2><p>Item yang membutuhkan tindak lanjut Anda</p></div><button className="text-button" type="button">Lihat semua <span>&gt;</span></button></div><div className="work-list"><article className="work-row"><span className="work-symbol contract" /><div className="work-info"><strong>Review Kontrak Kerja Sama</strong><span>PT Karya Utama - Kontrak</span></div><span className="pill urgent">Menunggu review</span><span className="due">Hari ini</span></article><article className="work-row"><span className="work-symbol opinion" /><div className="work-info"><strong>Permintaan Legal Opinion</strong><span>Divisi Operasional - Legal Opinion</span></div><span className="pill progress">Dalam proses</span><span className="due">27 Nov</span></article><article className="work-row"><span className="work-symbol license" /><div className="work-info"><strong>Perpanjangan Izin Operasional</strong><span>Perizinan - Legalitas</span></div><span className="pill reminder">Pengingat</span><span className="due">30 Nov</span></article></div></section><section className="panel deadline-panel"><div className="panel-heading"><div><h2>Tenggat Terdekat</h2><p>7 hari ke depan</p></div><button className="text-button" type="button">Kalender <span>&gt;</span></button></div><div className="deadline-list"><article><span className="date-box"><b>27</b><small>NOV</small></span><span><strong>Review kontrak vendor</strong><small>Kontrak - Procurement</small></span><i className="dot amber-dot" /></article><article><span className="date-box"><b>29</b><small>NOV</small></span><span><strong>Legal Opinion: pajak</strong><small>Legal Opinion - Finance</small></span><i className="dot violet-dot" /></article><article><span className="date-box"><b>02</b><small>DES</small></span><span><strong>Perpanjangan izin usaha</strong><small>Perizinan - Operasional</small></span><i className="dot green-dot" /></article></div></section></div>
          </>}
        </div>
      </section>
      {requestModalOpen && <NonProjectContractRequestModal onClose={() => setRequestModalOpen(false)} onSubmitted={() => { setRequestModalOpen(false); setRequestSuccess(true) }} />}
      {permitDocumentModalOpen && <PermitDocumentModal onClose={() => setPermitDocumentModalOpen(false)} onSubmitted={permit => { setPermitRows(rows => [permit, ...rows]); setPermitDocumentModalOpen(false); showAppGrowl('Dokumen perizinan berhasil ditambahkan.') }} />}
      {legalOpinionModalOpen && <LegalOpinionRequestModal categories={legalOpinionCategories} onClose={() => setLegalOpinionModalOpen(false)} onSubmitted={() => { setLegalOpinionModalOpen(false); void getLegalOpinions().then(setLegalOpinionTransactions) }} />}
    </main>
  )
}

export default App






