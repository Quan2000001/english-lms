import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar, adminNav, studentNav } from './Sidebar'
import { Topbar } from './Topbar'
import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import { lastDays } from '../../lib/learning'
import { weekdayShort } from '../../lib/format'

function useCrumb(admin) {
  const { pathname } = useLocation()
  const items = (admin ? adminNav : studentNav).flatMap((g) => g.items)
  const match = items
    .filter((i) => pathname === i.to || (i.to !== '/' && i.to !== '/admin' && pathname.startsWith(`${i.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0]
  if (match) return match.label
  if (pathname.startsWith('/lessons/')) return 'Bài học'
  return admin && pathname === '/admin' ? 'Tổng quan' : pathname === '/' ? 'Dashboard' : null
}

function PageLoader() {
  return <div className="page-loader"><span className="spinner" /> Đang tải...</div>
}

function Shell({ admin, streakDays }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const crumb = useCrumb(admin)

  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className={`app-shell ${admin ? 'admin-shell' : ''}`}>
      <a href="#main" className="skip-link">Bỏ qua tới nội dung chính</a>
      <Sidebar user={user} admin={admin} open={open} onClose={() => setOpen(false)} onLogout={logout} streakDays={streakDays} />
      <main className="main-area">
        <Topbar user={user} onMenu={() => setOpen(true)} onLogout={logout} crumb={crumb} />
        <div className="page-content" id="main">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </div>
      </main>
    </div>
  )
}

export function StudentShell() {
  const { activity, dailyGoal } = useProgress()
  const days = lastDays(activity, 7).map((d) => ({ ...d, label: weekdayShort(d.date) }))
  return <Shell streakDays={{ days, goal: dailyGoal }} />
}

export function AdminShell() {
  return <Shell admin />
}
