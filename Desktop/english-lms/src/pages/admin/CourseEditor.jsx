import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, Clock3, Pencil, Plus, Trash2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { BackLink, EmptyState, Field } from '../../components/ui'
import { ConfirmDialog, Modal } from '../../components/Modal'
import { CourseFormModal } from './CourseForm'
import NotFound from '../NotFound'
import { LESSON_TYPES } from '../../data/courses'
import { courseMinutes, typeIcon } from '../../lib/learning'
import { formatMinutes } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const emptyLesson = { title: '', type: 'Vocabulary', minutes: 15, prompt: '', quizId: '' }

export default function AdminCourseEditor() {
  const { id } = useParams()
  const { courses, quizzes, vocabulary, updateCourse, addLesson, updateLesson, deleteLesson, moveLesson } = useData()
  const toast = useToast()
  const course = courses.find((c) => c.id === id)
  const [editInfo, setEditInfo] = useState(false)
  const [lesson, setLesson] = useState(null)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)
  useDocumentTitle(course?.title)

  if (!course) return <NotFound home="/admin/courses" title="Không tìm thấy khóa học" />

  const courseQuizzes = quizzes.filter((q) => q.courseId === course.id)
  const words = vocabulary.filter((w) => w.courseId === course.id).length

  const saveLesson = (e) => {
    e.preventDefault()
    const errs = {}
    if (lesson.title.trim().length < 3) errs.title = 'Tên bài học cần ít nhất 3 ký tự.'
    const minutes = Number(lesson.minutes)
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) errs.minutes = 'Thời lượng từ 1 đến 180 phút.'
    if (lesson.type === 'Quiz' && !lesson.quizId) errs.quizId = 'Chọn bài kiểm tra cho bài học dạng Quiz.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const payload = { title: lesson.title.trim(), type: lesson.type, minutes }
    if (['Speaking', 'Writing'].includes(lesson.type) && lesson.prompt?.trim()) payload.prompt = lesson.prompt.trim()
    if (lesson.type === 'Quiz') payload.quizId = lesson.quizId
    if (lesson.id) { updateLesson(course.id, lesson.id, payload); toast('Đã cập nhật bài học') } else { addLesson(course.id, payload); toast('Đã thêm bài học') }
    setLesson(null)
  }

  return (
    <>
      <BackLink to="/admin/courses"><ArrowLeft size={16} /> Danh sách khóa học</BackLink>
      <div className="editor-head panel">
        <div className={`course-cover ${course.color}`}><BookOpen size={28} /><span>{course.grade}</span></div>
        <div className="editor-head-copy">
          <div className="course-row-top"><span className="tag tag-blue">{course.subtitle}</span><span className={`status-pill ${course.status === 'Published' ? 'active-status' : 'pending'}`}>{course.status === 'Published' ? 'Đã xuất bản' : 'Nháp'}</span></div>
          <h1>{course.title}</h1>
          <p className="muted small">{course.description}</p>
          <small className="meta-line"><span>{course.level}</span><span>{course.category}</span><span><Clock3 size={12} /> {formatMinutes(courseMinutes(course))}</span><span>{words} từ vựng</span></small>
        </div>
        <div className="row-actions">
          <button className="btn btn-outline btn-sm" onClick={() => setEditInfo(true)}><Pencil size={14} /> Sửa thông tin</button>
          {course.status === 'Published' && <Link to={`/courses/${course.id}`} className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); toast('Đăng nhập bằng tài khoản học sinh để xem giao diện học viên.', 'info') }}>Xem như học sinh</Link>}
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div><h2>Danh sách bài học</h2><p>{course.units.length} bài học · dùng mũi tên để sắp xếp thứ tự.</p></div>
          <button className="btn btn-primary btn-sm" onClick={() => { setErrors({}); setLesson({ ...emptyLesson, quizId: courseQuizzes[0]?.id || '' }) }}><Plus size={15} /> Thêm bài học</button>
        </div>
        {course.units.length === 0 ? <EmptyState icon={BookOpen} title="Chưa có bài học" message="Thêm bài học đầu tiên cho khóa học này." /> : (
          <div className="unit-list editor">
            {course.units.map((u, i) => {
              const Icon = typeIcon(u.type)
              return (
                <div className="unit-row" key={u.id}>
                  <div className="unit-status"><span>{String(i + 1).padStart(2, '0')}</span></div>
                  <div className="unit-type-icon"><Icon size={16} /></div>
                  <div className="unit-copy"><b>{u.title}</b><small>{u.type} · {u.minutes} phút{u.quizId ? ` · ${quizzes.find((q) => q.id === u.quizId)?.title || 'Quiz đã xóa'}` : ''}</small></div>
                  <div className="row-actions">
                    <button className="icon-btn sm" disabled={i === 0} onClick={() => moveLesson(course.id, u.id, -1)} aria-label="Lên"><ArrowUp size={15} /></button>
                    <button className="icon-btn sm" disabled={i === course.units.length - 1} onClick={() => moveLesson(course.id, u.id, 1)} aria-label="Xuống"><ArrowDown size={15} /></button>
                    <button className="icon-btn sm" onClick={() => { setErrors({}); setLesson({ ...emptyLesson, ...u }) }} aria-label="Sửa"><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" onClick={() => setDeleting(u)} aria-label="Xóa"><Trash2 size={15} /></button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {editInfo && <CourseFormModal initial={course} onClose={() => setEditInfo(false)} onSave={(d) => { updateCourse(course.id, d); toast('Đã cập nhật khóa học'); setEditInfo(false) }} />}

      <Modal open={!!lesson} onClose={() => setLesson(null)} title={lesson?.id ? 'Sửa bài học' : 'Thêm bài học'}
        footer={<><button className="btn btn-outline" onClick={() => setLesson(null)}>Hủy</button><button className="btn btn-primary" form="lesson-form">Lưu bài học</button></>}>
        {lesson && (
          <form id="lesson-form" className="form-grid" onSubmit={saveLesson} noValidate>
            <Field label="Tên bài học" error={errors.title} full><input value={lesson.title} onChange={(e) => setLesson({ ...lesson, title: e.target.value })} placeholder="Reading: ..." /></Field>
            <Field label="Loại bài"><select value={lesson.type} onChange={(e) => setLesson({ ...lesson, type: e.target.value })}>{LESSON_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Thời lượng (phút)" error={errors.minutes}><input type="number" min={1} max={180} value={lesson.minutes} onChange={(e) => setLesson({ ...lesson, minutes: e.target.value })} /></Field>
            {['Speaking', 'Writing'].includes(lesson.type) && (
              <Field label={lesson.type === 'Speaking' ? 'Câu hỏi luyện nói' : 'Đề bài viết'} full>
                <textarea rows={2} value={lesson.prompt || ''} onChange={(e) => setLesson({ ...lesson, prompt: e.target.value })} placeholder="Nhập đề bài bằng tiếng Anh..." />
              </Field>
            )}
            {lesson.type === 'Quiz' && (
              <Field label="Bài kiểm tra" error={errors.quizId} hint={courseQuizzes.length ? '' : 'Khóa học chưa có bài kiểm tra – tạo trong mục Nội dung học.'} full>
                <select value={lesson.quizId} onChange={(e) => setLesson({ ...lesson, quizId: e.target.value })}>
                  <option value="">— Chọn bài kiểm tra —</option>
                  {courseQuizzes.map((q) => <option key={q.id} value={q.id}>{q.title} ({q.questions.length} câu)</option>)}
                </select>
              </Field>
            )}
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} confirmLabel="Xóa bài học"
        onConfirm={() => { deleteLesson(course.id, deleting.id); toast('Đã xóa bài học', 'info') }}
        title="Xóa bài học?" message={`Bài “${deleting?.title}” sẽ bị xóa khỏi khóa học.`} />
    </>
  )
}
