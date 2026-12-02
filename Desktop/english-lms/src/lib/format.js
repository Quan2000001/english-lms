export const pad2 = (n) => String(n).padStart(2, '0')

export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const dateKey = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}` }
export const daysBetween = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / 86400000)

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const WEEKDAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
export const weekdayShort = (d) => WEEKDAYS_SHORT[new Date(d).getDay()]
export const longDateVi = (d = new Date()) => `${WEEKDAYS[d.getDay()]}, ${pad2(d.getDate())} tháng ${pad2(d.getMonth() + 1)}, ${d.getFullYear()}`
export const shortDate = (iso) => { const d = new Date(iso); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` }
export const timeOf = (iso) => { const d = new Date(iso); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}` }

export const formatMinutes = (m) => {
  const mins = Math.round(m)
  if (mins < 60) return `${mins} phút`
  const h = Math.floor(mins / 60)
  return mins % 60 ? `${h} giờ ${mins % 60} phút` : `${h} giờ`
}
export const formatHours = (m) => `${(m / 60).toFixed(1).replace(/\.0$/, '')}h`
export const formatClock = (sec) => `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`

export const initials = (name = '') => name.trim().split(/\s+/).slice(-2).map((x) => x[0] || '').join('').toUpperCase()
export const shortName = (name = '') => name.trim().split(/\s+/).slice(-2).join(' ')

export const relativeDue = (days) => {
  if (days < 0) return `Quá hạn ${-days} ngày`
  if (days === 0) return 'Hết hạn hôm nay'
  if (days === 1) return 'Còn 1 ngày'
  return `Còn ${days} ngày`
}

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export function downloadCSV(filename, rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = '﻿' + rows.map((r) => r.map(escape).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
