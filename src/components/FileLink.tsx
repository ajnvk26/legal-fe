import type { ReactNode } from 'react'

export function isPdfFile(name: string, mimeType?: string) {
  return mimeType === 'application/pdf' || name.trim().toLowerCase().endsWith('.pdf')
}

export function FileLink({ url, name, mimeType, className, children }: { url?: string; name: string; mimeType?: string; className?: string; children?: ReactNode }) {
  const pdf = isPdfFile(name, mimeType)
  const serverFile = url && !url.startsWith('blob:') && !url.startsWith('data:')
  const href = pdf && serverFile ? `${url}${url.includes('?') ? '&' : '?'}inline=1` : url
  return <a href={href} className={className} target={pdf ? '_blank' : undefined} rel={pdf ? 'noopener noreferrer' : undefined} download={pdf ? undefined : name} title={pdf ? 'Buka PDF di tab baru' : `Unduh ${name}`}>{children ?? name}</a>
}
