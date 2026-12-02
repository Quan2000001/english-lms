import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, ChartNoAxesCombined, FileCheck2, Plus, TriangleAlert, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { PageTitle, ProgressBar, StatCard } from '../../components/ui'
import { StudentTable } from './Students'
import { GRADES } from '../../data/courses'
import { useDocumentTitle } from '../../lib/hooks'

const COLORS = ['blue', 'green', 'purple', 'orange']

export default function AdminDashboard() {
  useDocumentTitle('Admin')
  const { students, courses, quizzes } = useData()
  const active = students.filter((s) => s.status === 'Active')
  const pending = students.filter((s) => s.status === 'Pending')
  const published = courses.filter((c) => c.status === 'Published')
  const drafts = courses.filter((c) => c.status === 'Draft')
  const questionCount = quizzes.reduce((s, q) => s + q.questions.length, 0)
  const avgProgress = active.length ? Math.round(active.reduce((s, x) => s + x.progress, 0) / active.length) : 0
  const recent = [...students].sort((a, b) => (b.joinedAt || '').localeCompare(a.joinedAt || '')).slice(0, 5)
  const top = [...active].sort((a, b) => b.score - a.score).slice(0, 5)

  const byGrade = GRADES.map((g) => ({ grade: g, count: students.filter((s) => s.grade === g).length })).filter((x) => x.count > 0)

  return (
    <>
      <PageTitle eyebrow="ADMINISTRATION" title="Tổng quan hệ thống" subtitle="Theo dõi tình hình học tập và vận hành EnglishHub."
        action={<Link to="/admin/courses?new=1" className="btn btn-primary"><Plus size={16} /> Tạo khóa học</Link>} />

      {(pending.length > 0 || drafts.length > 0) && (
        <div className="alert-row">
          {pending.length > 0 && <Link to="/admin/students?status=Pending" className="alert-card"><TriangleAlert size={17} /><span><b>{pending.length} tài khoản</b> đang chờ kích hoạt</span><ArrowRight size={15} /></Link>}
          {drafts.length > 0 && <Link to="/admin/courses" className="alert-card info"><BookOpen size={17} /><span><b>{drafts.length} khóa học</b> ở trạng thái nháp</span><ArrowRight size={15} /></Link>}
        </div>
      )}

      <div className="stats-grid">
        <StatCard icon={Users} label="Tổng học sinh" value={students.length} note={`${active.length} đang hoạt động`} tone="blue" />
        <StatCard icon={BookOpen} label="Khóa học" value={String(courses.length).padStart(2, '0')} note={`${published.length} đã xuất bản`} tone="green" />
        <StatCard icon={FileCheck2} label="Bài kiểm tra" value={quizzes.length} note={`${questionCount} câu hỏi trong ngân hàng`} tone="orange" />
        <StatCard icon={ChartNoAxesCombined} label="Tiến độ TB" value={`${avgProgress}%`} note="Học sinh đang hoạt động" tone="purple" />
      </div>

      <div className="dashboard-grid admin-dash-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Học sinh mới</h2><p>Tài khoản được tạo gần đây.</p></div><Link to="/admin/students" className="text-link">Quản lý học sinh <ArrowRight size={14} /></Link></div>
          <StudentTable students={recent} />
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Phân bố học sinh</h2><p>Theo khối lớp</p></div></div>
          {byGrade.map((x, i) => {
            const pct = Math.round((x.count / students.length) * 100)
            return <div className="grade-stat" key={x.grade}><div><span>{x.grade} · {x.count} học sinh</span><b>{pct}%</b></div><ProgressBar value={pct} color={COLORS[i % COLORS.length]} /></div>
          })}
        </section>
      </div>

      <div className="dashboard-grid admin-dash-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Khóa học</h2><p>Trạng thái và số bài học</p></div><Link to="/admin/courses" className="text-link">Tất cả <ArrowRight size={14} /></Link></div>
          <div className="admin-course-list compact">
            {courses.map((c) => (
              <Link to={`/admin/courses/${c.id}`} className="admin-course-row plain" key={c.id}>
                <div className={`course-cover ${c.color}`}><BookOpen size={20} /></div>
                <div className="admin-course-copy"><b>{c.title}</b><small>{c.grade} · {c.units.length} bài học</small></div>
                <span className={`status-pill ${c.status === 'Published' ? 'active-status' : 'pending'}`}>{c.status === 'Published' ? 'Đã xuất bản' : 'Nháp'}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Học sinh tiêu biểu</h2><p>Điểm trung bình cao nhất</p></div></div>
          <ol className="leaderboard">
            {top.map((s, i) => (
              <li key={s.id}><span className={`rank r${i + 1}`}>{i + 1}</span><span className="lb-name"><b>{s.name}</b><small>{s.grade}</small></span><strong>{s.score}</strong></li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}
