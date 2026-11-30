import { useState } from 'react'
import './modal.css'
export function Select2Field({ value, options, placeholder = 'Pilih opsi', onChange }: { value: string; options: Array<{ value: string; label: string }>; placeholder?: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false); const selected = options.find(option => option.value === value)
  return <span className="multi-select select2-field"><button type="button" className="multi-select-trigger" onClick={() => setOpen(current => !current)} aria-expanded={open}><span className={selected ? '' : 'multi-select-placeholder'}>{selected?.label ?? placeholder}</span><span>⌄</span></button>{open && <span className="multi-select-menu">{options.map(option => <button type="button" className={`multi-select-option ${option.value === value ? 'selected' : ''}`} key={option.value} onClick={() => { onChange(option.value); setOpen(false) }}>{option.label}{option.value === value && <span>✓</span>}</button>)}</span>}</span>
}
