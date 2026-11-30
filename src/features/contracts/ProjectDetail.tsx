import { Link, useSearchParams } from 'react-router-dom'
import type { Project } from './ProjectsTable'
import './project-detail.css'
import { ProjectContractsTable } from './ProjectContractsTable'
import { ConsultationTopics } from './ConsultationTopics'
import { useConsultationUnread } from './useConsultationUnread'
import { UnreadCount } from '../../components/UnreadCount'

type Tab = 'Kontrak' | 'Konsultasi'
export function ProjectDetail({ project }: { project: Project }) {
  const consultationUnread = useConsultationUnread(project.code)
  const [searchParams, setSearchParams] = useSearchParams()
  const chatRoom = searchParams.get('chat')
  const tab: Tab = chatRoom ? (chatRoom.includes('/KONSULTASI') ? 'Konsultasi' : 'Kontrak') : searchParams.get('tab') === 'konsultasi' ? 'Konsultasi' : 'Kontrak'
  function setTab(value: Tab) {
    setSearchParams(current => {
      current.delete('chat')
      current.set('tab', value === 'Konsultasi' ? 'konsultasi' : 'kontrak')
      return current
    })
  }

  return <>
    <Link className="project-back" to="/kontrak/proyek">← Daftar Proyek</Link>
    <div className="page-title-row"><div><p className="eyebrow">{project.code}</p><h1>{project.name}</h1></div><span className={`badge ${project.status === 'Berjalan' ? 'badge-warning' : 'badge-success'}`}>{project.status}</span></div>
    <dl className="project-detail-summary"><div><dt>Unit Kerja</dt><dd>{project.unit}</dd></div><div><dt>Mulai</dt><dd>{project.start}</dd></div><div><dt>Selesai</dt><dd>{project.end}</dd></div></dl>
    <div className="project-tabs" role="tablist" aria-label="Detail proyek">
      {(['Kontrak', 'Konsultasi'] as const).map(value => <button key={value} id={`tab-${value.replaceAll(' ', '-')}`} role="tab" aria-selected={tab === value} aria-controls="project-tab-content" className={tab === value ? 'selected' : ''} onClick={() => setTab(value)} type="button">{value}{value === 'Konsultasi' && <UnreadCount count={consultationUnread.data?.data.unreadCount ?? 0} />}</button>)}
    </div>
    <div id="project-tab-content" role="tabpanel" aria-labelledby={`tab-${tab.replaceAll(' ', '-')}`}>
      {tab === 'Kontrak' ? <ProjectContractsTable projectCode={project.code} /> : <ConsultationTopics key={project.code} projectId={project.code} />}
    </div>
  </>
}
