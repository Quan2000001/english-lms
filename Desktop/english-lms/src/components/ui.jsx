import { Link } from 'react-router-dom'
import { Inbox } from 'lucide-react'

export function PageTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-title-row">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {action && <div className="page-title-actions">{action}</div>}
    </div>
  )
}

export function ProgressBar({ value, color = 'blue', label }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className="progress-track" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`progress-fill ${color}`} style={{ width: `${v}%` }} />
    </div>
  )
}

export function ProgressRing({ value, size = 92, stroke = 9, children, color = '#347fc5' }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#edf1f5" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .5s' }} />
      </svg>
      <div className="progress-ring-label">{children}</div>
    </div>
  )
}

export function StatCard({ icon: Icon, label, value, note, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={26} /></div>
      <b>{title}</b>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}

export function Field({ label, error, hint, children, full }) {
  return (
    <label className={`field ${full ? 'field-full' : ''} ${error ? 'has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <small className="field-error">{error}</small> : hint ? <small className="field-hint">{hint}</small> : null}
    </label>
  )
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={`lesson-tabs ${className}`} role="tablist">
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={value === t.value ? 'active' : ''} onClick={() => onChange(t.value)}>
          {t.label}{t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function BackLink({ to, children }) {
  return <Link to={to} className="back-link">{children}</Link>
}

export function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null
  return (
    <div className="pagination">
      <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Trước</button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
        <button key={p} className={`page-btn ${p === page ? 'current' : ''}`} onClick={() => onChange(p)}>{p}</button>
      ))}
      <button className="btn btn-outline btn-sm" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Sau</button>
    </div>
  )
}
