import { CheckCircle2, Download, Trophy, Users, UserCheck } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { PageTitle, ProgressBar, StatCard } from '../../components/ui'
import { GRADES } from '../../data/courses'
import { STUDENT_STATUSES } from '../../data/people'
import { downloadCSV } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const BUCKETS = [[0, 25, '0–25%'], [25, 50, '25–50%'], [50, 75, '50–75%'], [75, 101, '75–100%']]
const avg = (arr, k) => (arr.length ? Math.round(arr.reduce((s, x) => s + (x[k] || 0), 0) / arr.length) : 0)

export default function AdminReports() {
  useDocumentTitle('Báo cáo')
  const { students, settings } = useData()
  const toast = useToast()
  const active = students.filter((s) => s.status === 'Active')
  const scored = active.filter((s) => s.score > 0)
  const passing = scored.filter((s) => s.score >= settings.passMark)
  const activeWeek = active.filter((s) => s.lastActive && Date.now() - new Date(s.lastActive) < 7 * 86400000)

  const byGrade = GRADES.map((g) => {
    const list = active.filter((s) => s.grade === g)
    return { grade: g, count: list.length, progress: avg(list, 'progress'), score: avg(list.filter((s) => s.score > 0), 'score') }
  }).filter((x) => x.count > 0)
  const buckets = BUCKETS.map(([lo, hi, label]) => ({ label, count: active.filter((s) => s.progress >= lo && s.progress < hi).length }))
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count))

  const exportCSV = () => {
    downloadCSV(`bao-cao-khoi-lop-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Khối lớp', 'Số học sinh hoạt động', 'Tiến độ TB (%)', 'Điểm TB'],
      ...byGrade.map((g) => [g.grade, g.count, g.progress, g.score]),
    ])
    toast('Đã xuất báo cáo CSV')
  }

  return (
    <>
      <PageTitle eyebrow="ANALYTICS" title="Báo cáo hệ thống" subtitle="Tổng hợp từ dữ liệu học sinh hiện có."
        action={<button className="btn btn-outline" onClick={exportCSV}><Download size={16} /> Xuất CSV</button>} />
      <div className="stats-grid">
        <StatCard icon={Users} label="Học sinh hoạt động" value={`${students.length ? Math.round((active.length / students.length) * 100) : 0}%`} note={`${active.length}/${students.length} tài khoản`} tone="green" />
        <StatCard icon={UserCheck} label="Học trong 7 ngày" value={activeWeek.length} note="Học sinh có truy cập" tone="blue" />
        <StatCard icon={Trophy} label="Điểm trung bình" value={`${avg(scored, 'score')}/100`} note="Học sinh đã làm bài" tone="orange" />
        <StatCard icon={CheckCircle2} label="Tỷ lệ đạt" value={`${scored.length ? Math.round((passing.length / scored.length) * 100) : 0}%`} note={`Điểm ≥ ${settings.passMark}`} tone="purple" />
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading"><div><h2>Hiệu quả theo khối lớp</h2><p>Tiến độ và điểm trung bình (học sinh hoạt động)</p></div></div>
          <div className="responsive-table">
            <table>
              <thead><tr><th>Khối lớp</th><th>Học sinh</th><th>Tiến độ TB</th><th>Điểm TB</th></tr></thead>
              <tbody>
                {byGrade.map((g) => (
                  <tr key={g.grade}>
                    <td><b>{g.grade}</b></td><td>{g.count}</td>
                    <td><div className="table-progress"><ProgressBar value={g.progress} /><small>{g.progress}%</small></div></td>
                    <td><span className={`status-pill ${g.score >= settings.passMark ? 'active-status' : 'warning'}`}>{g.score || '—'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h2>Phân bố tiến độ</h2><p>Số học sinh theo mức hoàn thành</p></div></div>
          <div className="histogram">
            {buckets.map((b) => (
              <div className="histo-col" key={b.label}>
                <div className="histo-bar-wrap"><div className="histo-bar" style={{ height: `${(b.count / maxBucket) * 100}%` }}><span>{b.count}</span></div></div>
                <small>{b.label}</small>
              </div>
            ))}
          </div>
          <div className="side-divider" />
          {Object.entries(STUDENT_STATUSES).map(([k, label]) => {
            const n = students.filter((s) => s.status === k).length
            return <div className="grade-stat" key={k}><div><span>{label}</span><b>{n}</b></div><ProgressBar value={students.length ? (n / students.length) * 100 : 0} color={k === 'Active' ? 'green' : k === 'Pending' ? 'orange' : 'purple'} /></div>
          })}
        </div>
      </div>
    </>
  )
}
