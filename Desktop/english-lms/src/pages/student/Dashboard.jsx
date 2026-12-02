import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronRight, Clock3, Flame, GraduationCap, Play, Target, Trophy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { ProgressBar, ProgressRing, StatCard } from '../../components/ui'
import { WeeklyChart } from '../../components/WeeklyChart'
import { ASSIGNMENT_STATUS, assignmentStatus, averageScore, calcStreak, courseProgress, courseState, lastDays, nextLesson, typeIcon } from '../../lib/learning'
import { dateKey, formatHours, longDateVi, relativeDue, shortName } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'
import { seedAssignments } from '../../data/people'

export function CourseRow({ course, completed }) {
  const p = courseProgress(course, completed)
  return (
    <Link to={`/courses/${course.id}`} className="course-row">
      <div className={`course-cover ${course.color}`}><BookOpen size={27} /><span>{course.grade}</span></div>
      <div className="course-row-info">
        <div className="course-row-top"><span className="tag tag-blue">{course.subtitle}</span><span className="muted tiny">{course.level}</span></div>
        <b>{course.title}</b>
        <div className="course-progress-label"><small>{p.percent}% hoàn thành</small><small>{p.done}/{p.total} bài học</small></div>
        <ProgressBar value={p.percent} />
      </div>
      <span className="row-arrow"><ChevronRight size={20} /></span>
    </Link>
  )
}

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const { user } = useAuth()
  const { courses, quizzes, settings } = useData()
  const progress = useProgress()
  const { completed, activity, attempts, dailyGoal } = progress

  const published = courses.filter((c) => c.status === 'Published')
  const totals = published.reduce((acc, c) => { const p = courseProgress(c, completed); return { done: acc.done + p.done, total: acc.total + p.total } }, { done: 0, total: 0 })
  const inProgress = published.filter((c) => courseState(c, completed) === 'in-progress')
  const myCourses = [...inProgress, ...published.filter((c) => !inProgress.includes(c))].slice(0, 3)
  const streak = calcStreak(activity)
  const avg = averageScore(attempts)

  const week = lastDays(activity, 7)
  const prevWeek = lastDays(activity, 7, 7)
  const weekMinutes = week.reduce((s, d) => s + d.minutes, 0)
  const prevMinutes = prevWeek.reduce((s, d) => s + d.minutes, 0)
  const trend = prevMinutes ? Math.round(((weekMinutes - prevMinutes) / prevMinutes) * 100) : null
  const todayMinutes = activity[dateKey()] || 0
  const goalPercent = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100))

  const next = nextLesson(published, completed)
  const NextIcon = next ? typeIcon(next.unit.type) : CheckCircle2
  const upcoming = seedAssignments
    .map((a) => ({ ...a, ...assignmentStatus(a, progress, settings.passMark) }))
    .filter((a) => a.status !== 'done')
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 3)
  const challengeQuiz = quizzes.find((q) => !attempts.some((a) => a.quizId === q.id)) || quizzes[0]

  return (
    <>
      <div className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow light">{longDateVi().toUpperCase()}</span>
          <h1>Xin chào, {shortName(user.name)}! <span>✦</span></h1>
          <p>{todayMinutes >= dailyGoal ? 'Tuyệt vời! Bạn đã đạt mục tiêu học hôm nay.' : `Hôm nay bạn đã học ${todayMinutes}/${dailyGoal} phút. Cố lên nhé!`}</p>
          <div className="welcome-actions">
            <Link to={next ? `/lessons/${next.unit.id}` : '/courses'} className="btn btn-white">{next ? 'Tiếp tục học' : 'Xem khóa học'} <ArrowRight size={16} /></Link>
            <span><Flame size={17} /> {streak > 0 ? `${streak} ngày học liên tiếp` : 'Bắt đầu chuỗi ngày học hôm nay'}</span>
          </div>
        </div>
        <div className="welcome-illustration"><div className="illustration-circle"><GraduationCap size={78} /></div><div className="float-star">✦</div><div className="float-book"><BookOpen size={27} /></div></div>
      </div>

      <div className="section-heading"><div><h2>Tổng quan học tập</h2><p>Theo dõi tiến độ và mục tiêu của bạn.</p></div><span className="period-chip">7 ngày gần nhất</span></div>
      <div className="stats-grid">
        <StatCard icon={BookOpen} label="Khóa học đang học" value={String(inProgress.length).padStart(2, '0')} note={`Trên tổng ${published.length} khóa học`} tone="blue" />
        <StatCard icon={CheckCircle2} label="Bài học hoàn thành" value={String(totals.done).padStart(2, '0')} note={`Trên tổng ${totals.total} bài học`} tone="green" />
        <StatCard icon={Trophy} label="Điểm trung bình" value={avg === null ? '—' : `${avg}/100`} note={`${attempts.length} lượt kiểm tra`} tone="orange" />
        <StatCard icon={Flame} label="Chuỗi ngày học" value={`${String(streak).padStart(2, '0')} ngày`} note={streak ? 'Cố gắng duy trì nhé!' : 'Học hôm nay để bắt đầu'} tone="purple" />
      </div>

      <div className="dashboard-grid">
        <section className="panel courses-panel">
          <div className="panel-heading"><div><h2>Khóa học của tôi</h2><p>Tiếp tục nơi bạn đã dừng lại.</p></div><Link to="/courses" className="text-link">Xem tất cả <ArrowRight size={15} /></Link></div>
          <div className="course-list">{myCourses.map((c) => <CourseRow key={c.id} course={c} completed={completed} />)}</div>
        </section>
        <section className="panel weekly-panel">
          <div className="panel-heading"><div><h2>Hoạt động học tập</h2><p>Thời gian học trong tuần (phút)</p></div></div>
          <div className="weekly-total">
            <strong>{formatHours(weekMinutes)}</strong>
            {trend !== null && <span className={`trend ${trend < 0 ? 'down' : ''}`}>{trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>}
            <small>{trend !== null ? 'so với tuần trước' : 'trong 7 ngày qua'}</small>
          </div>
          <WeeklyChart days={week} goal={dailyGoal} />
        </section>
      </div>

      <div className="dashboard-grid lower-grid three">
        <section className="panel">
          <div className="panel-heading"><div><h2>Bài học tiếp theo</h2><p>Đề xuất dành cho bạn</p></div></div>
          {next ? (
            <Link to={`/lessons/${next.unit.id}`} className="next-lesson">
              <div className="lesson-thumb"><NextIcon size={27} /></div>
              <div className="lesson-info">
                <span className="tag tag-blue">{next.unit.type.toUpperCase()} · {next.course.grade.toUpperCase()}</span>
                <b>{next.unit.title}</b>
                <small><Clock3 size={13} /> {next.unit.minutes} phút · {next.course.title}</small>
              </div>
              <span className="play-button"><Play size={17} fill="currentColor" /></span>
            </Link>
          ) : <p className="muted small">🎉 Bạn đã hoàn thành tất cả bài học hiện có!</p>}
          <div className="side-divider" />
          <div className="panel-heading compact"><div><h2>Bài tập sắp đến hạn</h2></div><Link to="/assignments" className="text-link">Tất cả</Link></div>
          {upcoming.length === 0 ? <p className="muted small">Không có bài tập nào đang chờ. 👏</p> : (
            <ul className="mini-list">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <CalendarDays size={15} />
                  <span><b>{a.title}</b><small className={a.daysLeft < 0 ? 'text-danger' : ''}>{relativeDue(a.daysLeft)}</small></span>
                  <span className={`status-pill ${ASSIGNMENT_STATUS[a.status].className}`}>{ASSIGNMENT_STATUS[a.status].label}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel goal-panel">
          <div className="panel-heading"><div><h2>Mục tiêu hôm nay</h2><p>Thay đổi trong Hồ sơ cá nhân</p></div></div>
          <div className="goal-body">
            <ProgressRing value={goalPercent} color={goalPercent >= 100 ? '#1b9b70' : '#347fc5'}><strong>{todayMinutes}</strong><small>/{dailyGoal} phút</small></ProgressRing>
            <p className="muted small">{goalPercent >= 100 ? 'Đã hoàn thành mục tiêu 🎯' : `Còn ${Math.max(0, dailyGoal - todayMinutes)} phút để đạt mục tiêu.`}</p>
          </div>
          {challengeQuiz && (
            <div className="challenge-panel inner">
              <div className="challenge-icon"><Target size={23} /></div>
              <div>
                <span className="tag tag-yellow">DAILY CHALLENGE</span>
                <h3>{challengeQuiz.title}</h3>
                <p>{challengeQuiz.questions.length} câu hỏi · {challengeQuiz.timeLimit ? `${challengeQuiz.timeLimit} phút` : 'Không giới hạn thời gian'}</p>
                <Link to={`/examinations/${challengeQuiz.id}`} className="text-link">Bắt đầu ngay <ArrowRight size={15} /></Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
