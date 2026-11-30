import type { SortingState } from '@tanstack/react-table'
import { notifyChatActivity } from './chat-storage'

export type ContractDocument = {
  id: string
  name: string
  mimeType?: string
  size: number
  uploadedBy: string
  uploadedAt: string
  versionId: string
  url: string
  details: DocumentDetails | null
}
export type DocumentDetails = { activityName: string; startDate: string; endDate: string; contractNumber: string }
export type DocumentQuery = { pageIndex: number; pageSize: number; sorting: SortingState; search: string }
export type DocumentUploadProgress = { percent: number | null; phase: 'uploading' | 'processing' }

async function request<T>(contractId: string, suffix: string, init?: RequestInit, fallbackMessage = 'Dokumen gagal diproses. Coba lagi.'): Promise<T> {
  const response = await fetch(`/api/v1/non-project-contracts/${encodeURIComponent(contractId)}/documents${suffix}`, {
    ...init, headers: { Accept: 'application/json', ...init?.headers },
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.errors ? Object.values(body.errors).flat().join(' ') : body?.message ?? fallbackMessage)
  return body
}

export function getDocuments(contractId: string, query: DocumentQuery) {
  const sort = query.sorting[0]
  const params = new URLSearchParams({
    page: String(query.pageIndex + 1), per_page: String(query.pageSize), search: query.search,
    sort: sort?.id ?? 'uploadedAt', direction: sort ? (sort.desc ? 'desc' : 'asc') : 'desc',
  })
  return request<{ data: ContractDocument[]; meta: { total: number } }>(contractId, `?${params}`, undefined, 'Daftar dokumen gagal dimuat. Periksa koneksi lalu coba lagi.')
}

export async function deleteDocument(contractId: string, documentId: string) {
  const result = await request<{ data: { deleted: boolean; storageCleanupPending: boolean } }>(contractId, `/${encodeURIComponent(documentId)}`, { method: 'DELETE' })
  notifyChatActivity()
  return result
}

export function saveDocumentDetails(contractId: string, documentId: string, details: DocumentDetails) {
  return request<{ data: ContractDocument }>(contractId, `/${encodeURIComponent(documentId)}/details`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details),
  })
}

export function uploadDocument(contractId: string, id: string, file: File, onProgress?: (progress: DocumentUploadProgress) => void): Promise<{ data: ContractDocument }> {
  const form = new FormData()
  form.append('id', id)
  form.append('file', file)
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/v1/non-project-contracts/${encodeURIComponent(contractId)}/documents`)
    xhr.setRequestHeader('Accept', 'application/json')
    xhr.timeout = 5 * 60 * 1000
    xhr.upload.onprogress = event => {
      const percent = event.lengthComputable && event.total > 0 ? Math.min(100, Math.floor(event.loaded / event.total * 100)) : null
      onProgress?.({ percent, phase: percent === 100 ? 'processing' : 'uploading' })
    }
    xhr.upload.onload = () => onProgress?.({ percent: 100, phase: 'processing' })
    xhr.onload = () => {
      let body: { data?: ContractDocument; message?: string; errors?: Record<string, string[]> }
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        reject(new Error('Respons server tidak valid. Periksa koneksi lalu coba upload lagi.'))
        return
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(body?.errors ? Object.values(body.errors).flat().join(' ') : body?.message ?? 'Dokumen gagal diunggah. Coba lagi.'))
        return
      }
      if (!body?.data?.id) {
        reject(new Error('Konfirmasi unggahan belum diterima. Coba upload lagi.'))
        return
      }
      notifyChatActivity()
      resolve({ data: body.data })
    }
    xhr.onerror = () => reject(new Error('Koneksi terputus saat upload. Periksa jaringan lalu coba lagi.'))
    xhr.ontimeout = () => reject(new Error('Upload melewati batas waktu. Silakan coba lagi.'))
    xhr.onabort = () => reject(new Error('Upload terhenti. Silakan coba lagi.'))
    xhr.send(form)
  })
}
