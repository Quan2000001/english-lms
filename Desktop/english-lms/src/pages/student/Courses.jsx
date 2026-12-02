import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Search, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { EmptyState, PageTitle, ProgressBar } from '../../components/ui'
import { courseMinutes, courseProgress, courseState } from '../../lib/learning'
import { formatMinutes } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const STATES = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'in-progress', label: 'Đang học' },
  { value: 'not-started', label: 'Chưa bắt đầu' },
  { value: 'completed', label: 'Đã hoàn thành' },
]

export default function CoursesPage() {
  useDocumentTitle('Khóa học của tôi')
  const { courses } = useData()
  const { completed } = useProgress()
  const [grade, setGrade] = useState('All')
  const [state, setState] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('default')

  const published = courses.filter((c) => c.status === 'Published')
  const grades = ['All', ...[...new Set(published.map((c) => c.grade))].sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = published.filter((c) =>
      (grade === 'All' || c.grade === grade) &&
      (state === 'all' || courseState(c, completed) === state) &&
      (!q || `${c.title} ${c.subtitle} ${c.category} ${c.description}`.toLowerCase().includes(q)))
    if (sort === 'progress') list.sort((a, b) => courseProgress(b, completed).percent - courseProgress(a, completed).percent)
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title))
    return list
  }, [published, grade, state, query, sort, completed])

  const reset = () => { setGrade('All'); setState('all'); setQuery(''); setSort('default') }

  return (
    <>
      <PageTitle eyebrow="MY LEARNING" title="Khóa học của tôi" subtitle="Khám phá và tiếp tục các chương trình học tiếng Anh." />
      <div className="toolbar">
        <div className="filter-row">
          {grades.map((g) => <button key={g} className={`filter-chip ${grade === g ? 'selected' : ''}`} onClick={() => setGrade(g)}>{g === 'All' ? 'Tất cả' : g}</button>)}
        </div>
        <div className="toolbar-right">
          <div className="top-search inline"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm khóa học..." aria-label="Tìm khóa học" /></div>
          <select className="select" value={state} onChange={(e) => setState(e.target.value)} aria-label="Lọc trạng thái">{STATES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sắp xếp">
            <option value="default">Mặc định</option><option value="progress">Tiến độ cao nhất</option><option value="title">Tên A → Z</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel"><EmptyState icon={SearchX} title="Không có khóa học phù hợp" message="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm." action={<button className="btn btn-outline btn-sm" onClick={reset}>Xóa bộ lọc</button>} /></div>
      ) : (
        <div className="course-grid">
          {filtered.map((c) => {
            const p = courseProgress(c, completed)
            const st = courseState(c, completed)
            return (
              <div className="course-card" key={c.id}>
                <div className={`course-card-art ${c.color}`}>
                  <span>{c.grade}</span>
                  {st === 'completed' && <span className="card-badge"><CheckCircle2 size={13} /> Hoàn thành</span>}
                  <BookOpen size={45} /><b>{c.title}</b>
                </div>
                <div className="course-card-body">
                  <div className="course-row-top"><span className="tag tag-blue">{c.subtitle}</span><span className="tag tag-gray">{c.level}</span></div>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                  <div className="course-meta"><span><BookOpen size={14} />{c.units.length} bài học</span><span><Clock3 size={14} />{formatMinutes(courseMinutes(c))}</span></div>
                  <ProgressBar value={p.percent} color={st === 'completed' ? 'green' : 'blue'} />
                  <div className="course-card-bottom">
                    <small>{p.done}/{p.total} bài · {p.percent}%</small>
                    <Link to={`/courses/${c.id}`} className="btn btn-outline btn-sm">{st === 'not-started' ? 'Bắt đầu' : st === 'completed' ? 'Ôn tập' : 'Vào học'} <ArrowRight size={14} /></Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
