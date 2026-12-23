import type { ReactNode } from 'react'
import { back } from '../App'

export function Header({ title, onBack, right }: { title: string; onBack?: (() => void) | true; right?: ReactNode }) {
  return (
    <header className="hdr">
      {onBack ? (
        <button className="hdr-back" onClick={() => (onBack === true ? back() : onBack())} aria-label="返回">
          ‹ 返回
        </button>
      ) : (
        <span />
      )}
      <h1>{title}</h1>
      <span className="hdr-right">{right}</span>
    </header>
  )
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={String(o.value)} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Progress({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="row toggle">
      <span>
        {label}
        {hint && <small className="muted block">{hint}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}
