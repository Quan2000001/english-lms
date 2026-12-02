import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Award, BookOpen, BookText, CheckCircle2, ChevronRight, Clock3, GraduationCap, Trophy } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { BackLink, ProgressBar, ProgressRing } from '../../components/ui'
import NotFound from '../NotFound'
import { TYPE_META, bestAttempt, courseMinutes, courseProgress, typeIcon } from '../../lib/learning'
import { formatMinutes, shortDate } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

export default function CourseDetail() {
  const { id } = useParams()
  const { courses, vocabulary, quizzes } = useData()
  const { completed, attempts } = useProgress()
  const course = courses.find((c) => c.id === id && c.status === 'Published')
  useDocumentTitle(course?.title)

  if (!course) return <NotFound home="/courses" title="Không tìm thấy khóa học" message="Khóa học không tồn tại hoặc chưa được xuất bản." />

  const p = courseProgress(course, completed)
  const next = course.units.find((u) => !completed[u.id])
  const words = vocabulary.filter((w) => w.courseId === course.id)
  const quiz = quizzes.find((q) => q.courseId === course.id)
  const best = quiz ? bestAttempt(attempts, quiz.id) : null
  const remaining = course.units.filter((u) => !completed[u.id]).reduce((s, u) => s + (u.minutes || 0), 0)
  const skills = [...new Set(course.units.map((u) => u.type))]

  return (
    <>
      <BackLink to="/courses"><ArrowLeft size={16} /> Quay lại khóa học</BackLink>
      <div className="course-detail-hero">
        <div>
          <span className="tag tag-white">{course.subtitle}</span>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <div className="detail-meta">
            <span><BookOpen size={15} />{course.units.length} bài học</span>
            <span><Clock3 size={15} />{formatMinutes(courseMinutes(course))}</span>
            <span><GraduationCap size={15} />{course.grade} · {course.level}</span>
          </div>
          {course.units.length > 0 && (
            <Link to={`/lessons/${(next || course.units[0]).id}`} className="btn btn-white hero-cta">
              {p.done === 0 ? 'Bắt đầu học' : next ? 'Học tiếp' : 'Ôn tập lại'} <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <div className="detail-hero-icon"><GraduationCap size={74} /></div>
      </div>

      <div className="detail-columns">
        <section className="panel">
          <div className="panel-heading"><div><h2>Nội dung khóa học</h2><p>Hoàn thành từng bài để mở khóa hành trình tiếp theo.</p></div><span className="tag tag-green">{p.done}/{p.total} bài</span></div>
          <div className="skill-chips">{skills.map((s) => { const Icon = typeIcon(s); return <span key={s} className="skill-chip"><Icon size={13} />{TYPE_META[s]?.label || s}</span> })}</div>
          <div className="unit-list">
            {course.units.map((unit, i) => {
              const Icon = typeIcon(unit.type)
              const done = completed[unit.id]
              const isNext = next?.id === unit.id
              return (
                <Link to={`/lessons/${unit.id}`} className={`unit-row ${isNext ? 'is-next' : ''}`} key={unit.id}>
                  <div className={`unit-status ${done ? 'done' : ''}`}>{done ? <CheckCircle2 size={18} /> : <span>{String(i + 1).padStart(2, '0')}</span>}</div>
                  <div className="unit-type-icon"><Icon size={16} /></div>
                  <div className="unit-copy">
                    <b>{unit.title}</b>
                    <small>{unit.type} · {unit.minutes} phút{done ? ` · Hoàn thành ${shortDate(done)}` : ''}</small>
                  </div>
                  {isNext && <span className="tag tag-yellow">TIẾP THEO</span>}
                  <span className="unit-open">{done ? 'Ôn tập' : 'Học ngay'} <ChevronRight size={15} /></span>
                </Link>
              )
            })}
          </div>
        </section>
        <aside className="detail-aside-stack">
          <div className="panel detail-side">
            <h3>Tiến độ khóa học</h3>
            <div className="ring-row">
              <ProgressRing value={p.percent} color={p.percent === 100 ? '#1b9b70' : '#347fc5'}><strong>{p.percent}%</strong></ProgressRing>
              <div>
                <p className="muted small">Bạn đã hoàn thành <b>{p.done}</b> trên <b>{p.total}</b> bài học.</p>
                {remaining > 0 && <p className="muted small">Còn khoảng {formatMinutes(remaining)} để hoàn thành.</p>}
              </div>
            </div>
            <ProgressBar value={p.percent} color={p.percent === 100 ? 'green' : 'blue'} />
            <div className="side-divider" />
            <div className="side-stat"><span>Trình độ</span><b>{course.level}</b></div>
            <div className="side-stat"><span>Khối lớp</span><b>{course.grade}</b></div>
            <div className="side-stat"><span>Chủ đề</span><b>{course.category}</b></div>
            <div className="side-stat"><span>Chứng nhận</span><b className={p.percent === 100 ? 'text-success' : ''}>{p.percent === 100 ? 'Đã đạt' : 'Chưa đạt'}</b></div>
            {p.percent === 100 && <div className="certificate"><Award size={20} /><span>Chúc mừng! Bạn đã hoàn thành khóa học.</span></div>}
          </div>
          <div className="panel detail-side">
            <h3>Tài nguyên</h3>
            <div className="resource-row"><div className="stat-icon blue"><BookText size={18} /></div><div><b>{words.length} từ vựng</b><small>Xem trong tab Từ vựng của mỗi bài học</small></div></div>
            {quiz && (
              <Link to={`/examinations/${quiz.id}`} className="resource-row">
                <div className="stat-icon orange"><Trophy size={18} /></div>
                <div><b>{quiz.title}</b><small>{best ? `Điểm cao nhất: ${best.percent}%` : `${quiz.questions.length} câu hỏi · chưa làm`}</small></div>
                <ChevronRight size={16} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
