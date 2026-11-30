const contractTypeColors: Record<string, string> = {
  pengadaan: 'badge-info',
  sewa: 'badge-purple',
  nda: 'badge-cyan',
}

export function ContractTypeBadge({ type }: { type: string }) {
  const color = contractTypeColors[type.trim().toLowerCase()] ?? 'badge-neutral'
  return <span className={`badge ${color}`}>{type}</span>
}
