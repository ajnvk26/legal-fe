export async function updatePermitStatus(id: string, status: string) {
  const response = await fetch(`/api/v1/permit-documents/${encodeURIComponent(id)}/status`, { method: 'PATCH', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
  if (!response.ok) throw new Error('Status perizinan gagal diperbarui.')
}
