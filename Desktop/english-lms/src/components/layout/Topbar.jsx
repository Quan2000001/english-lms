import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, BookOpen, ChevronRight, LogOut, Menu, Search, Settings, UserRound, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useClickOutside } from '../../lib/hooks'
import { usePersistentState } from '../../lib/storage'
import { initials } from '../../lib/format'
import { typeIcon } from '../../lib/learning'
import { seedNotifications } from '../../data/people'

function GlobalSearch({ admin }) {
  const { courses, students } = useData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef(null)
  const ref = useClickOutside(useCallback(() => setOpen(false), []), open)

  // Ctrl/⌘ + K để focus ô tìm kiếm
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus(); setOpen(true) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out = []
    const visible = admin ? courses : courses.filter((c) => c.status === 'Published')
    visible.forEach((c) => {
      if (`${c.title} ${c.subtitle} ${c.grade}`.toLowerCase().includes(q)) out.push({ key: c.id, icon: BookOpen, title: c.title, meta: `Khóa học · ${c.grade}`, to: admin ? `/admin/courses/${c.id}` : `/courses/${c.id}` })
      if (!admin) c.units.forEach((u) => {
        if (u.title.toLowerCase().includes(q)) out.push({ key: u.id, icon: typeIcon(u.type), title: u.title, meta: `Bài học · ${c.title}`, to: `/lessons/${u.id}` })
      })
    })
    if (admin) students.forEach((s) => {
      if (`${s.name} ${s.email}`.toLowerCase().includes(q)) out.push({ key: `s-${s.id}`, icon: Users, title: s.name, meta: `Học sinh · ${s.email}`, to: `/admin/students?q=${encodeURIComponent(s.email)}` })
    })
    return out.slice(0, 8)
  }, [query, courses, students, admin])

  const go = (r) => { navigate(r.to); setQuery(''); setOpen(false); inputRef.current?.blur() }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
    else if (e.key === 'Enter' && results[cursor]) go(results[cursor])
    else if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur() }
  }

  return (
    <div className="search-wrap" ref={ref}>
      <div className="top-search">
        <Search size={17} />
        <input ref={inputRef} value={query} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
          onChange={(e) => { setQuery(e.target.value); setCursor(0); setOpen(true) }}
          placeholder={admin ? 'Tìm học sinh, khóa học...' : 'Tìm kiếm bài học...'} aria-label="Tìm kiếm" />
        <kbd className="kbd">Ctrl K</kbd>
      </div>
      {open && query.trim() && (
        <div className="dropdown search-results">
          {results.length === 0 ? <div className="dropdown-empty">Không tìm thấy kết quả cho “{query}”.</div> : results.map((r, i) => (
            <button key={r.key} className={`dropdown-item ${i === cursor ? 'focused' : ''}`} onMouseEnter={() => setCursor(i)} onClick={() => go(r)}>
              <span className="dropdown-icon"><r.icon size={16} /></span>
              <span className="dropdown-text"><b>{r.title}</b><small>{r.meta}</small></span>
              <ChevronRight size={15} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Notifications({ user }) {
  const admin = user.role === 'admin'
  const list = seedNotifications[admin ? 'admin' : 'student']
  const [readIds, setReadIds] = usePersistentState(`notifications:${user.email}`, [])
  const [open, setOpen] = useState(false)
  const ref = useClickOutside(useCallback(() => setOpen(false), []), open)
  const unread = list.filter((n) => !readIds.includes(n.id)).length

  return (
    <div className="menu-wrap" ref={ref}>
      <button className="icon-btn notification-btn" onClick={() => setOpen((o) => !o)} aria-label={`Thông báo (${unread} chưa đọc)`} aria-expanded={open}>
        <Bell size={19} />{unread > 0 && <i />}
      </button>
      {open && (
        <div className="dropdown notif-menu">
          <div className="dropdown-head">
            <b>Thông báo</b>
            {unread > 0 && <button className="link-btn" onClick={() => setReadIds(list.map((n) => n.id))}>Đánh dấu đã đọc</button>}
          </div>
          {list.map((n) => (
            <Link key={n.id} to={n.to} className={`notif-item ${readIds.includes(n.id) ? '' : 'unread'}`}
              onClick={() => { setReadIds((r) => (r.includes(n.id) ? r : [...r, n.id])); setOpen(false) }}>
              <b>{n.title}</b><small>{n.body}</small><em>{n.ago}</em>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside(useCallback(() => setOpen(false), []), open)
  const admin = user.role === 'admin'
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="top-avatar" onClick={() => setOpen((o) => !o)} aria-label="Tài khoản" aria-expanded={open}>{admin ? 'AD' : initials(user.name)}</button>
      {open && (
        <div className="dropdown user-menu">
          <div className="dropdown-head column"><b>{user.name}</b><small>{user.email}</small></div>
          <Link className="dropdown-item" to={admin ? '/admin/settings' : '/profile'} onClick={() => setOpen(false)}>
            <span className="dropdown-icon">{admin ? <Settings size={16} /> : <UserRound size={16} />}</span>
            <span className="dropdown-text"><b>{admin ? 'Cài đặt hệ thống' : 'Hồ sơ cá nhân'}</b></span>
          </Link>
          <button className="dropdown-item danger" onClick={onLogout}>
            <span className="dropdown-icon"><LogOut size={16} /></span><span className="dropdown-text"><b>Đăng xuất</b></span>
          </button>
        </div>
      )}
    </div>
  )
}

export function Topbar({ user, onMenu, onLogout, crumb }) {
  const admin = user.role === 'admin'
  return (
    <header className="topbar">
      <button className="icon-btn mobile-menu" onClick={onMenu} aria-label="Mở menu"><Menu size={21} /></button>
      <div className="breadcrumb">
        <span>EnglishHub</span><ChevronRight size={14} />
        <span>{admin ? 'Admin Portal' : 'Student Portal'}</span>
        {crumb && <><ChevronRight size={14} /><b>{crumb}</b></>}
      </div>
      <div className="topbar-actions">
        <GlobalSearch admin={admin} />
        <Notifications user={user} />
        <UserMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  )
}
