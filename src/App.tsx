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
import { DashboardPage } from './features/dashboard/DashboardPage'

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
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [chatUnreadRooms, setChatUnreadRooms] = useState<Record<string, number>>({})
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Kontrak menunggu review', message: 'Review Kontrak Kerja Sama perlu ditindaklanjuti.', time: '5 menit lalu', unread: true },
    { id: 2, title: 'Legal opinion baru', message: 'Permintaan legal opinion dari Divisi Operasional.', time: '1 jam lalu', unread: true },
    { id: 3, title: 'Perizinan mendekati tenggat', message: 'Izin operasional akan berakhir dalam 30 hari.', time: 'Kemarin', unread: true },
  ])
  function simulateChatNotification() {
    const id = `demo-${Date.now()}`
    window.dispatchEvent(new CustomEvent('legal-chat-new-message', { detail: { id, roomId: 'PRJ-024/KTR/001', senderId: 'demo-user', senderName: 'User Demo', text: 'Mohon review dokumen kontrak terbaru.', createdAt: new Date().toISOString(), receivedAt: new Date().toISOString(), readAt: null, activity: null, attachments: [], attachmentCount: 0 } }))
    setNotificationOpen(false)
    showAppGrowl('Simulasi pesan chat baru berhasil dibuat.')
  }
  useEffect(() => {
    if (!profileOpen && !notificationOpen) return
    const closeOnOutside = (event: MouseEvent) => { const target = event.target as Element; if (!target.closest('.profile-menu-wrap')) setProfileOpen(false); if (!target.closest('.notification-wrap')) setNotificationOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setProfileOpen(false) }
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => { document.removeEventListener('mousedown', closeOnOutside); document.removeEventListener('keydown', closeOnEscape) }
  }, [profileOpen, notificationOpen])
  useEffect(() => {
    const onMessage = (event: Event) => {
      const message = (event as CustomEvent<{ roomId?: string; senderId?: string }>).detail
      if (!message.roomId || message.senderId === 'local-legal-admin') return
      setChatUnreadRooms(current => ({ ...current, [message.roomId!]: (current[message.roomId!] ?? 0) + 1 }))
    }
    window.addEventListener('legal-chat-new-message', onMessage)
    const onRead = (event: Event) => { const rooms = new Set((event as CustomEvent<{ rooms: string[] }>).detail.rooms); setChatUnreadRooms(current => Object.fromEntries(Object.entries(current).filter(([room]) => !rooms.has(room)))) }
    window.addEventListener('legal-chat-read', onRead)
    return () => { window.removeEventListener('legal-chat-new-message', onMessage); window.removeEventListener('legal-chat-read', onRead) }
  }, [])
  const chatUnreadTotal = Object.values(chatUnreadRooms).reduce((sum, count) => sum + count, 0)
  const projectUnread = Object.entries(chatUnreadRooms).filter(([room]) => !room.startsWith('non-proyek/') && !room.startsWith('legal-opinion/')).reduce((sum, [, count]) => sum + count, 0)
  const nonProjectUnread = Object.entries(chatUnreadRooms).filter(([room]) => room.startsWith('non-proyek/')).reduce((sum, [, count]) => sum + count, 0)
  const unreadByProject = Object.entries(chatUnreadRooms).reduce<Record<string, number>>((result, [room, count]) => { const code = room.split('/')[0]; if (code.startsWith('PRJ-')) result[code] = (result[code] ?? 0) + count; return result }, {})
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
          <button className={`nav-item ${isContractPage ? 'active' : ''}`} onClick={() => setContractsExpanded(value => !value)} type="button" aria-expanded={contractsExpanded}><span className="nav-icon"><NavIcon name="K" /></span><span className="nav-label">Kontrak</span>{chatUnreadTotal > 0 && <span className="sidebar-notification-badge">{chatUnreadTotal > 99 ? '99+' : chatUnreadTotal}</span>}<span className={`chevron ${contractsExpanded ? 'open' : ''}`}>v</span></button>
          {contractsExpanded && <div className="subnav"><button className={`subnav-item ${active === 'Proyek' ? 'selected' : ''}`} onClick={() => setActive('Proyek')} type="button"><span className="subnav-dot" />Proyek{projectUnread > 0 && <span className="sidebar-notification-badge">{projectUnread > 99 ? '99+' : projectUnread}</span>}</button><button className={`subnav-item ${active === 'Non-Proyek' ? 'selected' : ''}`} onClick={() => setActive('Non-Proyek')} type="button"><span className="subnav-dot" />Non-Proyek{nonProjectUnread > 0 && <span className="sidebar-notification-badge">{nonProjectUnread > 99 ? '99+' : nonProjectUnread}</span>}</button></div>}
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
        <header className="topbar"><div className="breadcrumb">Legal Management <span>/</span> {isContractPage ? <>Kontrak <span>/</span> {active}</> : isMasterPage ? <>Master <span>/</span> {active}</> : active}</div><div className="topbar-right"><span className="today">{formatUserDate()}</span><div className="notification-wrap"><button className="icon-button notification-button" type="button" aria-label={`${notifications.filter(item => item.unread).length + chatUnreadTotal} notifikasi belum dibaca`} aria-expanded={notificationOpen} onClick={() => { setNotificationOpen(value => !value); setProfileOpen(false) }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>{(notifications.some(item => item.unread) || chatUnreadTotal > 0) && <span className="notification-badge">{notifications.filter(item => item.unread).length + chatUnreadTotal}</span>}</button>{notificationOpen && <div className="notification-menu"><div className="notification-menu-header"><strong>Notifikasi</strong><button type="button" onClick={() => setNotifications(items => items.map(item => ({ ...item, unread: false })))}>Tandai semua dibaca</button></div><button type="button" className="notification-demo-button" onClick={simulateChatNotification}>+ Simulasikan pesan chat</button>{chatUnreadTotal > 0 && <div className="notification-item unread"><span className="notification-dot" /><span><strong>Pesan chat baru</strong><small>{chatUnreadTotal} pesan baru di ruang diskusi.</small><em>Perbarui otomatis</em></span></div>}{notifications.map(item => <button className={`notification-item ${item.unread ? 'unread' : ''}`} type="button" key={item.id} onClick={() => setNotifications(items => items.map(current => current.id === item.id ? { ...current, unread: false } : current))}><span className="notification-dot" /><span><strong>{item.title}</strong><small>{item.message}</small><em>{item.time}</em></span></button>)}</div>}</div><div className="profile-menu-wrap"><button className="icon-button" type="button" aria-label="Profil pengguna" aria-expanded={profileOpen} onClick={() => { setProfileOpen(value => !value); setNotificationOpen(false) }}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.2 3.2-5 7-5s6.3 1.8 7 5" /></svg></button>{profileOpen && <div className="profile-menu"><strong>Legal Admin</strong><small>Administrator</small><button type="button" onClick={() => { setProfileOpen(false); showAppGrowl('Sesi logout akan diproses setelah autentikasi diaktifkan.') }}>Log out</button></div>}</div></div></header>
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
            <ProjectsTable data={projects} rowCount={projects.length} search={projectSearch} onSearchChange={setProjectSearch} unreadByProject={unreadByProject} onProjectClick={project => navigate(`/kontrak/proyek/${project.code}`)} />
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
            <DashboardPage />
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






