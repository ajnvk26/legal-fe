export type Permission = { id: number; key: string; name: string; module: string }
export type Role = { id: number; name: string; description: string | null; permission_ids: number[] }
export async function getRolesPermissions(): Promise<{ roles: Role[]; permissions: Permission[] }> {
  const response = await fetch('/api/v1/roles-permissions', { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Role dan permission gagal dimuat.')
  const result = await response.json(); return result.data
}
async function save(path: string, method: string, body: unknown) {
  const response = await fetch(`/api/v1/roles-permissions${path}`, { method, headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!response.ok) { const result = await response.json().catch(() => null); throw new Error(result?.message || 'Role gagal disimpan.') }
  return response.json()
}
export function createRole(payload: { name: string; description: string; permission_ids: number[] }) { return save('/roles', 'POST', payload) }
export function updateRole(id: number, payload: { name: string; description: string; permission_ids: number[] }) { return save(`/roles/${id}`, 'PATCH', payload) }
export async function deleteRole(id: number) { const response = await fetch(`/api/v1/roles-permissions/roles/${id}`, { method: 'DELETE', headers: { Accept: 'application/json' } }); if (!response.ok) { const result = await response.json().catch(() => null); throw new Error(result?.message || 'Role gagal dihapus.') } }
