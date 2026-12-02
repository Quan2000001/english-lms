import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, Clock3, Eye, EyeOff, LibraryBig, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { EmptyState, PageTitle } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import { CourseFormModal } from './CourseForm'
import { courseMinutes } from '../../lib/learning'
import { formatMinutes } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

export default function AdminCourses() {
  useDocumentTitle('Quản lý khóa học')
  const { courses, quizzes, addCourse, updateCourse, deleteCourse } = useData()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState(null) // null | {} | course
  const [deleting, setDeleting] = useState(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  // /admin/courses?new=1 → mở form tạo mới (từ nút trên Dashboard)
  useEffect(() => { if (params.get('new')) { setEditing({}); setParams({}, { replace: true }) } }, [params, setParams])

  const list = courses.filter((c) =>
    (status === 'all' || c.status === status) &&
    `${c.title} ${c.subtitle} ${c.grade}`.toLowerCase().includes(query.trim().toLowerCase()))

  const save = (data) => {
    if (data.id) { updateCourse(data.id, data); toast('Đã cập nhật khóa học') } else { addCourse(data); toast(`Đã tạo khóa học “${data.title}”`) }
    setEditing(null)
  }

  const togglePublish = (c) => {
    if (c.status !== 'Published' && c.units.length === 0) return toast('Cần có ít nhất 1 bài học trước khi xuất bản.', 'error')
    const next = c.status === 'Published' ? 'Draft' : 'Published'
    updateCourse(c.id, { status: next })
    toast(next === 'Published' ? `Đã xuất bản “${c.title}”` : `Đã chuyển “${c.title}” về nháp`, 'info')
  }

  return (
    <>
      <PageTitle eyebrow="COURSE MANAGEMENT" title="Quản lý khóa học" subtitle="Tạo và quản lý chương trình học tiếng Anh."
        action={<button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={16} /> Tạo khóa học</button>} />

      <div className="toolbar">
        <div className="filter-row">
          {[['all', 'Tất cả'], ['Published', 'Đã xuất bản'], ['Draft', 'Nháp']].map(([v, l]) => (
            <button key={v} className={`filter-chip ${status === v ? 'selected' : ''}`} onClick={() => setStatus(v)}>{l} ({v === 'all' ? courses.length : courses.filter((c) => c.status === v).length})</button>
          ))}
        </div>
        <div className="top-search inline"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm khóa học..." aria-label="Tìm khóa học" /></div>
      </div>

      {list.length === 0 ? <div className="panel"><EmptyState icon={LibraryBig} title="Không có khóa học" message="Tạo khóa học đầu tiên hoặc thay đổi bộ lọc." /></div> : (
        <div className="admin-course-list">
          {list.map((c) => {
            const quiz = quizzes.find((q) => q.courseId === c.id)
            return (
              <div className="panel admin-course-row" key={c.id}>
                <div className={`course-cover ${c.color}`}><BookOpen size={25} /></div>
                <div className="admin-course-copy">
                  <Link to={`/admin/courses/${c.id}`}><b>{c.title}</b></Link>
                  <small>{c.grade} · {c.level} · {c.subtitle}</small>
                  <small className="meta-line"><span><BookOpen size={12} /> {c.units.length} bài học</span><span><Clock3 size={12} /> {formatMinutes(courseMinutes(c))}</span>{quiz && <span>Quiz: {quiz.questions.length} câu</span>}</small>
                </div>
                <span className={`status-pill ${c.status === 'Published' ? 'active-status' : 'pending'}`}>{c.status === 'Published' ? 'Đã xuất bản' : 'Nháp'}</span>
                <div className="row-actions">
                  <button className="icon-btn" title={c.status === 'Published' ? 'Chuyển về nháp' : 'Xuất bản'} onClick={() => togglePublish(c)}>{c.status === 'Published' ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                  <button className="icon-btn" title="Sửa thông tin" onClick={() => setEditing(c)}><Pencil size={17} /></button>
                  <button className="icon-btn danger" title="Xóa" onClick={() => setDeleting(c)}><Trash2 size={17} /></button>
                  <Link to={`/admin/courses/${c.id}`} className="btn btn-outline btn-sm">Bài học</Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editing && <CourseFormModal initial={editing} onClose={() => setEditing(null)} onSave={save} />}
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} confirmLabel="Xóa khóa học"
        onConfirm={() => { deleteCourse(deleting.id); toast(`Đã xóa “${deleting.title}”`, 'info') }}
        title="Xóa khóa học?" message={`Khóa học “${deleting?.title}” cùng ${deleting?.units.length} bài học sẽ bị xóa. Học sinh sẽ không thể truy cập khóa học này nữa.`} />
    </>
  )
}
