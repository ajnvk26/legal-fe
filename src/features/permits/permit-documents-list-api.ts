import type { Permit } from './PermitsTable'
export async function getPermitDocuments(): Promise<Permit[]> {
  const response = await fetch('/api/v1/permits/documents', { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Daftar dokumen perizinan gagal dimuat.')
  const result = await response.json() as { data: Array<{ id: string; permitId: string; name: string; status: string; validFrom: string; validUntil: string; uploadedAt: string; updatedAt?: string; uploadedBy: string; createdBy?: string; updatedBy?: string; url: string }> }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const display = (value: string) => { const [year, month, day] = value.split('-'); return `${day} ${months[Number(month) - 1]} ${year}` }
  return result.data.map(item => ({ id: item.id, permitId: item.permitId, category: item.name, status: item.status, start: display(item.validFrom), end: display(item.validUntil), uploadedAt: item.uploadedAt, updatedAt: item.updatedAt, createdBy: item.createdBy, updatedBy: item.updatedBy, uploadedBy: item.uploadedBy, documentUrl: item.url, documentName: item.name }))
}
export async function deletePermitDocument(id: string): Promise<void> { const response = await fetch(`/api/v1/permit-documents/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Accept: 'application/json' } }); if (!response.ok) throw new Error('Dokumen perizinan gagal dihapus.') }

export async function getPermitHistory(permitId: string): Promise<Permit[]> {
  const response = await fetch(`/api/v1/permits/${encodeURIComponent(permitId)}/documents`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('History dokumen perizinan gagal dimuat.')
  const result = await response.json() as { data: Array<{ id: string; permitId: string; name: string; status: string; validFrom: string; validUntil: string; uploadedAt: string; updatedAt?: string; uploadedBy: string; url: string }> }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const display = (value: string) => { const [year, month, day] = value.split('-'); return `${day} ${months[Number(month) - 1]} ${year}` }
  return result.data.map(item => ({ id: item.id, permitId: item.permitId, category: item.name, status: item.status, start: display(item.validFrom), end: display(item.validUntil), uploadedAt: item.uploadedAt, updatedAt: item.updatedAt, uploadedBy: item.uploadedBy, documentUrl: item.url, documentName: item.name }))
}
