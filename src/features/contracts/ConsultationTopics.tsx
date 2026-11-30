import { createColumnHelper } from '@tanstack/react-table'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DataTable } from '../../components/DataTable'
import { UnreadCount } from '../../components/UnreadCount'
import { ContractChat } from './ContractChat'
import { createTopic, getTopicForRoom, getTopics } from './consultation-api'
import type { ConsultationTopic, TopicQuery } from './consultation-api'
import './consultation-topics.css'
import { formatUserDateTime } from '../../lib/date-time'
import { PageLoadingOverlay } from '../../components/PageLoadingOverlay'

function displayDate(value: string | null) {
  return value ? formatUserDateTime(value) : 'Belum ada pesan'
}

const column = createColumnHelper<ConsultationTopic>()
const columns = [
  column.accessor('title', { header: 'TOPIK', cell: info => <span className="consultation-topic-title">{info.getValue()}<UnreadCount count={info.row.original.unreadCount} /></span> }),
  column.accessor('createdBy', { header: 'DIBUAT OLEH' }),
  column.accessor('createdAt', { header: 'DIBUAT', cell: info => displayDate(info.getValue()) }),
  column.accessor('messageCount', { header: 'PESAN' }),
  column.accessor('lastActivity', { header: 'AKTIVITAS TERAKHIR', cell: info => displayDate(info.getValue()) }),
]
const emptyTopics: ConsultationTopic[] = []

export function ConsultationTopics({ projectId }: { projectId: string }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const room = searchParams.get('chat') ?? ''
  const queryClient = useQueryClient()
  const [query, setQuery] = useState<TopicQuery>({ pageIndex: 0, pageSize: 10, sorting: [], search: '' })
  const [formOpen, setFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [legacyError, setLegacyError] = useState('')
  const pendingId = useRef(crypto.randomUUID())
  const titleInput = useRef<HTMLInputElement>(null)
  const topics = useQuery({
    queryKey: ['consultation-topics', projectId, query],
    queryFn: () => getTopics(projectId, query),
    enabled: !room,
    placeholderData: keepPreviousData,
    staleTime: 15000,
  })
  const selectedTopic = useQuery({ queryKey: ['consultation-topic', projectId, room], queryFn: () => getTopicForRoom(projectId, room), enabled: Boolean(room), retry: false })

  useEffect(() => { if (formOpen) titleInput.current?.focus() }, [formOpen])
  useEffect(() => {
    let cancelled = false
    async function preserveLegacy() {
      try {
        const saved = JSON.parse(localStorage.getItem(`legal-discussion:${projectId}:Konsultasi`) ?? '[]')
        if (!Array.isArray(saved) || saved.length === 0) return
        await createTopic(projectId, { id: crypto.randomUUID(), title: 'Konsultasi Umum', legacy: true })
        if (!cancelled) await queryClient.invalidateQueries({ queryKey: ['consultation-topics', projectId] })
      } catch {
        if (!cancelled) setLegacyError('Percakapan lama belum dapat dipindahkan. Data browser masih tersedia, coba muat ulang.')
      }
    }
    void preserveLegacy()
    return () => { cancelled = true }
  }, [projectId, queryClient])

  const create = useMutation({
    mutationFn: () => createTopic(projectId, { id: pendingId.current, title: title.trim() }),
    onSuccess: async result => {
      await queryClient.invalidateQueries({ queryKey: ['consultation-topics', projectId] })
      setFormOpen(false)
      setTitle('')
      pendingId.current = crypto.randomUUID()
      openTopic(result.data)
    },
  })

  function openTopic(topic: ConsultationTopic) {
    setSearchParams(current => { current.set('tab', 'konsultasi'); current.set('chat', topic.roomId); return current })
  }
  function closeTopic() {
    setSearchParams(current => { current.set('tab', 'konsultasi'); current.delete('chat'); return current })
    void queryClient.invalidateQueries({ queryKey: ['consultation-topics', projectId] })
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (title.trim() && !create.isPending) create.mutate()
  }

  if (room) {
    if (selectedTopic.isPending) return <PageLoadingOverlay />
    if (selectedTopic.isError) return <div className="consultation-error" role="alert"><p>Topik tidak ditemukan atau gagal dimuat.</p><button type="button" onClick={() => { void selectedTopic.refetch() }}>Coba lagi</button><button type="button" onClick={closeTopic}>Daftar Topik</button></div>
    return <ContractChat key={room} number={room} title={selectedTopic.data.data.title} subtitle={`Konsultasi · ${projectId}`} onBack={closeTopic} backLabel="Daftar Topik" placeholder="Tulis pesan konsultasi..." emptyMessage="Belum ada pesan. Mulai konsultasi untuk topik ini." />
  }

  return <>
    <div className="consultation-toolbar"><h2>Topik Konsultasi</h2><button className="primary-button" type="button" onClick={() => { setFormOpen(true); create.reset() }}>＋ Buat Topik</button></div>
    {legacyError && <p role="alert">{legacyError}</p>}
    {formOpen && <form className="consultation-topic-form" onSubmit={submit}>
      <label htmlFor="consultation-title">Judul topik</label>
      <input ref={titleInput} id="consultation-title" value={title} onChange={event => { setTitle(event.target.value); pendingId.current = crypto.randomUUID() }} placeholder="Contoh: Klarifikasi klausul pembayaran" maxLength={200} required disabled={create.isPending} />
      {create.isError && <p role="alert">{create.error.message}</p>}
      <div><button type="button" className="consultation-cancel" disabled={create.isPending} onClick={() => setFormOpen(false)}>Batal</button><button className="primary-button" type="submit" disabled={create.isPending || !title.trim()}>{create.isPending ? 'Menyimpan...' : 'Buat Topik & Buka Chat'}</button></div>
    </form>}
    {topics.isError && <p className="consultation-error" role="alert">{topics.error.message} <button type="button" onClick={() => { void topics.refetch() }}>Coba lagi</button></p>}
    <DataTable columns={columns} data={topics.data?.data ?? emptyTopics} rowCount={topics.data?.meta.total ?? 0} serverSide search={query.search} onSearchChange={value => setQuery(current => ({ ...current, search: value, pageIndex: 0 }))} onQueryChange={setQuery} searchPlaceholder="Cari topik konsultasi..." emptyMessage={topics.isPending ? 'Memuat topik...' : topics.isError ? 'Daftar topik belum dapat dimuat.' : 'Belum ada topik yang sesuai. Buat topik untuk memulai konsultasi.'} onRowClick={openTopic} />
  </>
}
