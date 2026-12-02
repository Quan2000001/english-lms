import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock3, Flame, Star, Target, Trophy, Volume2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { EmptyState, PageTitle, ProgressBar, StatCard } from '../../components/ui'
import { WeeklyChart } from '../../components/WeeklyChart'
import { TYPE_META, averageScore, calcStreak, courseProgress, lastDays } from '../../lib/learning'
import { formatHours, formatMinutes, shortDate } from '../../lib/format'
import { speak } from '../../lib/media'
import { useDocumentTitle } from '../../lib/hooks'

export default function ProgressPage() {
  useDocumentTitle('Kết quả học tập')
  const { courses, vocabulary, quizzes, settings } = useData()
  const { completed, attempts, activity, savedWords, dailyGoal, toggleWord } = useProgress()
  const [range, setRange] = useState(7)

  const published = courses.filter((c) => c.status === 'Published')
  const allUnits = published.flatMap((c) => c.units)
  const doneUnits = allUnits.filter((u) => completed[u.id])
  const days = lastDays(activity, range)
  const minutes = days.reduce((s, d) => s + d.minutes, 0)
  const activeDays = days.filter((d) => d.minutes > 0).length
  const goalDays = days.filter((d) => d.minutes >= dailyGoal).length
  const avg = averageScore(attempts)

  // Tỷ lệ hoàn thành theo kỹ năng (loại bài học)
  const skills = Object.keys(TYPE_META).map((type) => {
    const units = allUnits.filter((u) => u.type === type)
    const done = units.filter((u) => completed[u.id]).length
    return { type, label: TYPE_META[type].label, total: units.length, done, percent: units.length ? Math.round((done / units.length) * 100) : 0 }
  }).filter((s) => s.total > 0)

  const words = vocabulary.filter((w) => savedWords.includes(w.id))
  const recentDone = Object.entries(completed).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 5)
    .map(([id, date]) => ({ date, unit: allUnits.find((u) => u.id === id), course: published.find((c) => c.units.some((u) => u.id === id)) }))
    .filter((x) => x.unit)

  return (
    <>
      <PageTitle eyebrow="MY REPORTS" title="Kết quả học tập" subtitle="Theo dõi quá trình và kết quả học tiếng Anh của bạn." />
      <div className="stats-grid">
        <StatCard icon={CheckCircle2} label="Bài học hoàn thành" value={`${doneUnits.length}/${allUnits.length}`} note="Tổng các khóa học" tone="green" />
        <StatCard icon={Trophy} label="Điểm trung bình" value={avg === null ? '—' : `${avg}/100`} note={`${attempts.length} lượt kiểm tra`} tone="orange" />
        <StatCard icon={Clock3} label="Thời gian học" value={formatHours(minutes)} note={`Trong ${range} ngày qua`} tone="blue" />
        <StatCard icon={Flame} label="Chuỗi ngày học" value={`${calcStreak(activity)} ngày`} note={`${activeDays}/${range} ngày có học`} tone="purple" />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div><h2>Thời gian học</h2><p>Đạt mục tiêu {dailyGoal} phút: {goalDays}/{range} ngày</p></div>
            <div className="segmented">
              {[7, 14].map((r) => <button key={r} className={range === r ? 'active' : ''} onClick={() => setRange(r)}>{r} ngày</button>)}
            </div>
          </div>
          <WeeklyChart days={days} goal={dailyGoal} />
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Theo kỹ năng</h2><p>Tỷ lệ bài học đã hoàn thành</p></div></div>
          {skills.map((s) => (
            <div className="grade-stat" key={s.type}>
              <div><span>{s.label}</span><b>{s.done}/{s.total}</b></div>
              <ProgressBar value={s.percent} color={s.percent === 100 ? 'green' : 'blue'} />
            </div>
          ))}
        </section>
      </div>

      <div className="dashboard-grid">
        <div className="panel report-panel no-margin">
          <div className="panel-heading"><div><h2>Tiến độ theo khóa học</h2><p>Tỷ lệ hoàn thành nội dung học tập.</p></div></div>
          {published.map((c) => {
            const p = courseProgress(c, completed)
            return (
              <Link to={`/courses/${c.id}`} className="report-course" key={c.id}>
                <div><b>{c.title}</b><small>{c.grade} · {c.subtitle} · {p.done}/{p.total} bài</small></div>
                <strong>{p.percent}%</strong>
                <div className="report-progress"><ProgressBar value={p.percent} color={p.percent === 100 ? 'green' : 'blue'} /></div>
              </Link>
            )
          })}
        </div>
        <div className="panel">
          <div className="panel-heading"><div><h2>Hoạt động gần đây</h2><p>Các bài học vừa hoàn thành</p></div></div>
          {recentDone.length === 0 ? <EmptyState icon={Target} title="Chưa có hoạt động" message="Hoàn thành bài học đầu tiên để bắt đầu theo dõi." /> : (
            <ul className="timeline">
              {recentDone.map((x) => (
                <li key={x.unit.id}>
                  <span className="timeline-dot" />
                  <div><b>{x.unit.title}</b><small>{x.course?.title} · {shortDate(x.date)} · {formatMinutes(x.unit.minutes)}</small></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="panel table-panel report-panel">
        <div className="table-toolbar"><b>Lịch sử bài kiểm tra</b><Link to="/examinations" className="text-link">Làm bài kiểm tra</Link></div>
        {attempts.length === 0 ? <EmptyState icon={Trophy} title="Chưa làm bài kiểm tra nào" /> : (
          <div className="responsive-table">
            <table>
              <thead><tr><th>Bài kiểm tra</th><th>Ngày</th><th>Số câu đúng</th><th>Điểm</th><th>Kết quả</th></tr></thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td><b>{quizzes.find((q) => q.id === a.quizId)?.title || 'Bài kiểm tra đã xóa'}</b></td>
                    <td>{shortDate(a.date)}</td>
                    <td>{a.score}/{a.total}</td>
                    <td><div className="table-progress"><ProgressBar value={a.percent} color={a.percent >= settings.passMark ? 'green' : 'orange'} /><small>{a.percent}%</small></div></td>
                    <td><span className={`status-pill ${a.percent >= settings.passMark ? 'active-status' : 'warning'}`}>{a.percent >= settings.passMark ? 'Đạt' : 'Chưa đạt'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel report-panel">
        <div className="panel-heading"><div><h2>Sổ từ vựng của tôi</h2><p>{words.length} từ đã lưu – bấm ngôi sao trong bài học để thêm từ.</p></div></div>
        {words.length === 0 ? <EmptyState icon={Star} title="Sổ từ vựng trống" /> : (
          <div className="word-grid">
            {words.map((w) => (
              <div className="word-chip" key={w.id}>
                <div><b>{w.word}</b><small>{w.ipa} · {w.vi}</small></div>
                <button className="icon-btn sm" onClick={() => speak(w.word)} aria-label={`Phát âm ${w.word}`}><Volume2 size={15} /></button>
                <button className="icon-btn sm starred" onClick={() => toggleWord(w.id)} aria-label="Bỏ lưu"><Star size={15} fill="currentColor" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
