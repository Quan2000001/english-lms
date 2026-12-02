import { Link } from 'react-router-dom'
import { ArrowRight, CircleHelp, Clock3, FileCheck2, ListChecks, Trophy } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { EmptyState, PageTitle, StatCard } from '../../components/ui'
import { averageScore, bestAttempt } from '../../lib/learning'
import { formatClock, shortDate } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

export default function ExamsPage() {
  useDocumentTitle('Bài kiểm tra')
  const { quizzes, courses, settings } = useData()
  const { attempts } = useProgress()
  const available = quizzes.filter((q) => q.questions.length > 0 && courses.some((c) => c.id === q.courseId && c.status === 'Published'))
  const passed = available.filter((q) => (bestAttempt(attempts, q.id)?.percent ?? -1) >= settings.passMark).length
  const avg = averageScore(attempts)

  return (
    <>
      <PageTitle eyebrow="ASSESSMENT" title="Bài kiểm tra" subtitle="Kiểm tra kiến thức và củng cố những gì bạn đã học." />
      <div className="stats-grid">
        <StatCard icon={FileCheck2} label="Bài kiểm tra" value={available.length} note="Đang mở" tone="blue" />
        <StatCard icon={Trophy} label="Đã đạt" value={`${passed}/${available.length}`} note={`Điểm đạt ≥ ${settings.passMark}%`} tone="green" />
        <StatCard icon={ListChecks} label="Lượt làm bài" value={attempts.length} note="Tổng số lần" tone="purple" />
        <StatCard icon={CircleHelp} label="Điểm trung bình" value={avg === null ? '—' : `${avg}%`} note="Tất cả các lượt" tone="orange" />
      </div>

      {available.length === 0 ? <div className="panel"><EmptyState title="Chưa có bài kiểm tra" message="Giáo viên chưa mở bài kiểm tra nào." /></div> : (
        <div className="exam-grid">
          {available.map((q) => {
            const course = courses.find((c) => c.id === q.courseId)
            const best = bestAttempt(attempts, q.id)
            const count = attempts.filter((a) => a.quizId === q.id).length
            const pass = best && best.percent >= settings.passMark
            return (
              <div className="panel exam-card" key={q.id}>
                <div className="exam-card-top">
                  <span className="tag tag-blue">{course?.grade.toUpperCase()} · {q.skill.toUpperCase()}</span>
                  {best && <span className={`status-pill ${pass ? 'active-status' : 'warning'}`}>{pass ? 'Đạt' : 'Chưa đạt'}</span>}
                </div>
                <h3>{q.title}</h3>
                <div className="course-meta">
                  <span><ListChecks size={14} />{q.questions.length} câu hỏi</span>
                  <span><Clock3 size={14} />{q.timeLimit ? `${q.timeLimit} phút` : 'Không giới hạn'}</span>
                </div>
                <div className="exam-score">
                  {best ? <><strong>{best.percent}%</strong><small>Điểm cao nhất · {count} lượt</small></> : <small className="muted">Chưa làm bài</small>}
                </div>
                <Link to={`/examinations/${q.id}`} className={`btn ${best ? 'btn-outline' : 'btn-primary'} btn-full`}>
                  {best ? (settings.allowRetake ? 'Làm lại' : 'Xem kết quả') : 'Bắt đầu làm bài'} <ArrowRight size={15} />
                </Link>
              </div>
            )
          })}
        </div>
      )}

      {attempts.length > 0 && (
        <div className="panel table-panel report-panel">
          <div className="table-toolbar"><b>Lịch sử làm bài</b><span className="tag tag-blue">{attempts.length} lượt</span></div>
          <div className="responsive-table">
            <table>
              <thead><tr><th>Bài kiểm tra</th><th>Ngày làm</th><th>Thời gian</th><th>Số câu đúng</th><th>Điểm</th></tr></thead>
              <tbody>
                {attempts.slice(0, 10).map((a) => (
                  <tr key={a.id}>
                    <td><b>{quizzes.find((q) => q.id === a.quizId)?.title || 'Bài kiểm tra đã xóa'}</b></td>
                    <td>{shortDate(a.date)}</td>
                    <td>{formatClock(a.durationSec)}</td>
                    <td>{a.score}/{a.total}</td>
                    <td><span className={`status-pill ${a.percent >= settings.passMark ? 'active-status' : 'warning'}`}>{a.percent}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
