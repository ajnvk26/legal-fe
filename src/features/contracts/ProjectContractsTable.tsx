import { createColumnHelper } from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import { DataTable } from '../../components/DataTable'
import { dateSortValue } from './ProjectsTable'
import { ContractChat } from './ContractChat'
import { getUnreadCounts, subscribeChatActivity, subscribeNewMessages } from './chat-storage'
import { useSearchParams } from 'react-router-dom'

type ProjectContract = {
  number: string
  title: string
  kind: string
  date: string
  status: 'On Review' | 'Final'
}

const column = createColumnHelper<ProjectContract>()
function getColumns(onChat: (contract: ProjectContract) => void, unreadCounts: Record<string, number>) {
  return [
  column.accessor('number', { header: 'NOMOR KONTRAK' }),
  column.accessor('title', { header: 'NAMA DOKUMEN' }),
  column.accessor('kind', { header: 'JENIS', cell: info => <span className="badge badge-neutral">{info.getValue()}</span> }),
  column.accessor('date', {
    header: 'TANGGAL',
    sortingFn: (a, b) => dateSortValue(a.original.date) - dateSortValue(b.original.date),
  }),
  column.accessor('status', {
    header: 'STATUS',
    cell: info => <span className={`badge ${info.getValue() === 'Final' ? 'badge-success' : 'badge-warning'}`}>{info.getValue()}</span>,
  }),
  column.display({
    id: 'actions',
    header: 'AKSI',
    enableSorting: false,
    size: 64,
    cell: info => (
      <button
        className="contract-chat-button"
        type="button"
        aria-label={`Chat ${info.row.original.title}, ${unreadCounts[info.row.original.number] ?? 0} aktivitas belum dibaca`}
        title={`Chat ${info.row.original.title}`}
        onClick={() => onChat(info.row.original)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          <path d="M8 10h8M8 14h5" />
        </svg>
        {(unreadCounts[info.row.original.number] ?? 0) > 0 && <span className="chat-unread-badge" aria-hidden="true">{unreadCounts[info.row.original.number] > 99 ? '99+' : unreadCounts[info.row.original.number]}</span>}
      </button>
    ),
  }),
]
}

export function ProjectContractsTable({ projectCode }: { projectCode: string }) {
  const [search, setSearch] = useState('')
  const [chatContract, setChatContract] = useState<ProjectContract | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const [unreadError, setUnreadError] = useState('')
  const contracts = useMemo<ProjectContract[]>(() => [
    { number: `${projectCode}/KTR/001`, title: 'Kontrak Awal', kind: 'Kontrak Awal', date: '12 Jan 2026', status: 'Final' },
    { number: `${projectCode}/ADD/001`, title: 'Addendum I', kind: 'Addendum', date: '15 Mar 2026', status: 'Final' },
    { number: `${projectCode}/ADD/002`, title: 'Addendum II', kind: 'Addendum', date: '10 Nov 2026', status: 'On Review' },
  ], [projectCode])

  useEffect(() => {
    const roomId = searchParams.get('chat')
    setChatContract(contracts.find(contract => contract.number === roomId) ?? null)
  }, [searchParams, contracts])

  function openChat(contract: ProjectContract) {
    setSearchParams(current => { current.set('chat', contract.number); return current })
  }

  function closeChat() {
    setSearchParams(current => { current.delete('chat'); return current })
  }

  useEffect(() => {
    let disposed = false
    let requestId = 0
    async function refresh() {
      const currentRequest = ++requestId
      try {
        const counts = await getUnreadCounts(contracts.map(contract => contract.number))
        if (!disposed && currentRequest === requestId) { setUnreadCounts(counts); setUnreadError('') }
      } catch {
        if (!disposed && currentRequest === requestId) setUnreadError('Jumlah aktivitas chat belum dapat dimuat.')
      }
    }
    void refresh()
    const unsubscribe = subscribeChatActivity(() => { void refresh() })
    const unsubscribeNew = subscribeNewMessages(message => { if (contracts.some(contract => contract.number === message.roomId) && message.senderId !== 'local-legal-admin') setUnreadCounts(current => ({ ...current, [message.roomId]: (current[message.roomId] ?? 0) + 1 })) })
    return () => { disposed = true; unsubscribe(); unsubscribeNew() }
  }, [contracts])

  if (chatContract) return <ContractChat key={chatContract.number} number={chatContract.number} title={chatContract.title} onBack={closeChat} />

  return <>
    {unreadError && <p role="status">{unreadError}</p>}
    <DataTable columns={getColumns(openChat, unreadCounts)} data={contracts} rowCount={contracts.length} search={search} onSearchChange={setSearch} searchPlaceholder="Cari nomor, nama dokumen, atau jenis kontrak..." emptyMessage="Belum ada kontrak yang sesuai dengan pencarian." />
  </>
}
