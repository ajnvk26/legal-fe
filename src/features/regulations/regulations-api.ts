export type Regulation = { id: string; category: string; formula: string | null }
const json = async (url: string, init?: RequestInit) => { const response = await fetch(url, { ...init, headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init?.headers } }); if (!response.ok) throw new Error('Regulasi / SK gagal diproses.'); return response.json() }
export async function getRegulations(): Promise<Regulation[]> { return (await json('/api/v1/regulations')).data }
export async function createRegulation(data: Omit<Regulation, 'id'>): Promise<Regulation> { return (await json('/api/v1/regulations', { method: 'POST', body: JSON.stringify(data) })).data }
export async function updateRegulation(id: string, data: Omit<Regulation, 'id'>): Promise<Regulation> { return (await json(`/api/v1/regulations/${id}`, { method: 'PATCH', body: JSON.stringify(data) })).data }
export async function deleteRegulation(id: string): Promise<void> { await json(`/api/v1/regulations/${id}`, { method: 'DELETE' }) }
