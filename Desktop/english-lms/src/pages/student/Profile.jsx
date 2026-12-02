import { useState } from 'react'
import { Award, CheckCircle2, Mail, RotateCcw, Save, School, Target } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { Field, PageTitle } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import { averageScore, calcStreak, courseProgress } from '../../lib/learning'
import { initials, shortDate } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const GOALS = [10, 15, 20, 30, 45, 60]

export default function ProfilePage() {
  useDocumentTitle('Hồ sơ cá nhân')
  const { user } = useAuth()
  const { students, courses, updateStudentByEmail } = useData()
  const progress = useProgress()
  const toast = useToast()
  const record = students.find((s) => s.email === user.email)
  const [name, setName] = useState(user.name)
  const [error, setError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const published = courses.filter((c) => c.status === 'Published')
  const finishedCourses = published.filter((c) => { const p = courseProgress(c, progress.completed); return p.total && p.done === p.total })
  const streak = calcStreak(progress.activity)
  const avg = averageScore(progress.attempts)

  const badges = [
    { label: 'Bài học đầu tiên', ok: Object.keys(progress.completed).length >= 1 },
    { label: 'Chuỗi 3 ngày', ok: streak >= 3 },
    { label: 'Chuỗi 7 ngày', ok: streak >= 7 },
    { label: 'Điểm TB ≥ 80', ok: avg !== null && avg >= 80 },
    { label: 'Sưu tầm 10 từ', ok: progress.savedWords.length >= 10 },
    { label: 'Hoàn thành 1 khóa học', ok: finishedCourses.length >= 1 },
  ]

  const saveName = (e) => {
    e.preventDefault()
    if (name.trim().split(/\s+/).length < 2) return setError('Vui lòng nhập đầy đủ họ và tên.')
    setError('')
    updateStudentByEmail(user.email, { name: name.trim() })
    toast('Đã cập nhật hồ sơ')
  }

  return (
    <>
      <PageTitle eyebrow="MY ACCOUNT" title="Hồ sơ cá nhân" subtitle="Quản lý thông tin và mục tiêu học tập của bạn." />
      <div className="detail-columns">
        <div className="profile-stack">
          <section className="panel profile-card">
            <div className="profile-avatar">{initials(user.name)}</div>
            <div>
              <h2>{user.name}</h2>
              <p className="muted small"><Mail size={13} /> {user.email} · <School size={13} /> {user.grade}</p>
              {record && <p className="muted tiny">Tham gia từ {shortDate(record.joinedAt)}</p>}
            </div>
          </section>

          <form className="panel settings-panel full" onSubmit={saveName}>
            <h2>Thông tin cá nhân</h2>
            <Field label="Họ và tên" error={error}><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Email" hint="Email đăng nhập do quản trị viên cấp, không thể tự thay đổi."><input value={user.email} disabled /></Field>
            <Field label="Khối lớp" hint="Liên hệ quản trị viên nếu cần đổi khối lớp."><input value={user.grade} disabled /></Field>
            <button className="btn btn-primary" disabled={name.trim() === user.name}><Save size={15} /> Lưu thay đổi</button>
          </form>

          <section className="panel settings-panel full">
            <h2><Target size={17} /> Mục tiêu học mỗi ngày</h2>
            <p className="muted small">Mục tiêu dùng để tính chuỗi ngày học và hiển thị trên Dashboard.</p>
            <div className="goal-options">
              {GOALS.map((g) => (
                <button key={g} type="button" className={`goal-option ${progress.dailyGoal === g ? 'selected' : ''}`} onClick={() => { progress.setDailyGoal(g); toast(`Mục tiêu mới: ${g} phút/ngày`) }}>
                  <strong>{g}</strong><small>phút</small>
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="profile-stack">
          <section className="panel detail-side">
            <h3>Thành tích</h3>
            <div className="badge-grid">
              {badges.map((b) => (
                <div key={b.label} className={`badge ${b.ok ? 'earned' : ''}`}>
                  {b.ok ? <Award size={20} /> : <CheckCircle2 size={20} />}<small>{b.label}</small>
                </div>
              ))}
            </div>
            <p className="muted tiny">Đã đạt {badges.filter((b) => b.ok).length}/{badges.length} huy hiệu.</p>
          </section>
          <section className="panel detail-side">
            <h3>Dữ liệu học tập</h3>
            <p className="muted small">Tiến độ đang được lưu trên trình duyệt này. Bạn có thể xóa để bắt đầu lại từ đầu.</p>
            <button className="btn btn-danger btn-full" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Đặt lại tiến độ học</button>
          </section>
        </aside>
      </div>

      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} confirmLabel="Đặt lại"
        onConfirm={() => { progress.resetProgress(); toast('Đã đặt lại tiến độ học', 'info') }}
        title="Đặt lại tiến độ học?" message="Toàn bộ bài học đã hoàn thành, ghi chú, lịch sử kiểm tra và sổ từ vựng sẽ bị xóa. Không thể hoàn tác." />
    </>
  )
}
