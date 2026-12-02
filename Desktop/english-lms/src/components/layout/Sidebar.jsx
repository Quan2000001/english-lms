import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen, CalendarDays, ChartNoAxesCombined, ClipboardList, FileCheck2, GraduationCap, LayoutDashboard,
  LibraryBig, LogOut, Settings, Sparkles, UserRound, Users, X,
} from 'lucide-react'
import { initials } from '../../lib/format'

export const studentNav = [
  { label: 'TỔNG QUAN', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'Khóa học của tôi', icon: BookOpen },
    { to: '/schedule', label: 'Lịch học', icon: CalendarDays },
  ] },
  { label: 'HỌC TẬP', items: [
    { to: '/assignments', label: 'Bài tập', icon: ClipboardList },
    { to: '/examinations', label: 'Bài kiểm tra', icon: FileCheck2 },
    { to: '/progress', label: 'Kết quả học tập', icon: ChartNoAxesCombined },
  ] },
  { label: 'TÀI KHOẢN', items: [{ to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound }] },
]

export const adminNav = [
  { label: 'QUẢN LÝ', items: [
    { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Học sinh', icon: Users },
    { to: '/admin/courses', label: 'Khóa học', icon: LibraryBig },
    { to: '/admin/content', label: 'Nội dung học', icon: BookOpen },
  ] },
  { label: 'HỆ THỐNG', items: [
    { to: '/admin/reports', label: 'Báo cáo', icon: ChartNoAxesCombined },
    { to: '/admin/settings', label: 'Cài đặt', icon: Settings },
  ] },
]

const isActive = (to, pathname) => {
  if (to === '/' || to === '/admin') return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function Sidebar({ user, admin = false, open, onClose, onLogout, streakDays }) {
  const { pathname } = useLocation()
  const nav = admin ? adminNav : studentNav
  return (
    <>
      {open && <div className="mobile-overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Điều hướng chính">
        <div className="sidebar-brand">
          <Link to={admin ? '/admin' : '/'} className="brand"><span className="brand-icon"><GraduationCap size={23} /></span><span>English<span className="brand-accent">Hub</span></span></Link>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Đóng menu"><X size={19} /></button>
        </div>
        <div className="workspace-label">{admin ? 'ADMIN WORKSPACE' : 'STUDENT PORTAL'}</div>
        <nav className="side-nav">
          {nav.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-heading">{group.label}</div>
              {group.items.map((item) => {
                const active = isActive(item.to, pathname)
                return (
                  <Link key={item.to} to={item.to} className={`nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
                    <item.icon size={19} /><span>{item.label}</span>{active && <span className="nav-active-dot" />}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>
        {!admin && streakDays && (
          <div className="sidebar-promo">
            <div className="promo-icon"><Sparkles size={18} /></div>
            <b>Keep your streak!</b>
            <p>Học {streakDays.goal} phút mỗi ngày để duy trì thói quen.</p>
            <div className="streak-days">
              {streakDays.days.map((d) => <span key={d.key} className={d.minutes > 0 ? 'done' : ''} title={`${d.minutes} phút`}>{d.label}</span>)}
            </div>
          </div>
        )}
        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">{admin ? 'AD' : initials(user.name)}</div>
            <div className="profile-text"><b>{user.name}</b><small>{admin ? 'Administrator' : user.grade}</small></div>
            <button className="icon-btn" title="Đăng xuất" aria-label="Đăng xuất" onClick={onLogout}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
    </>
  )
}
