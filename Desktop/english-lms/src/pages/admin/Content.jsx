import { useState } from 'react'
import { BookText, CheckCircle2, ClipboardList, Pencil, Plus, Search, Trash2, Volume2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { EmptyState, Field, PageTitle, Tabs } from '../../components/ui'
import { ConfirmDialog, Modal } from '../../components/Modal'
import { WORD_TYPES } from '../../data/vocabulary'
import { speak } from '../../lib/media'
import { useDocumentTitle } from '../../lib/hooks'

const emptyWord = { word: '', ipa: '', type: 'noun', vi: '', example: '', exampleVi: '', courseId: '' }
const emptyQuestion = { question: '', options: ['', '', '', ''], answer: 0, explanation: '' }

function VocabularyManager() {
  const { vocabulary, courses, addWord, updateWord, deleteWord } = useData()
  const toast = useToast()
  const [course, setCourse] = useState('all')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)

  const list = vocabulary.filter((w) => (course === 'all' || w.courseId === course) && `${w.word} ${w.vi}`.toLowerCase().includes(query.trim().toLowerCase()))
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.word.trim()) errs.word = 'Nhập từ vựng.'
    else if (vocabulary.some((w) => w.id !== form.id && w.courseId === form.courseId && w.word.toLowerCase() === form.word.trim().toLowerCase())) errs.word = 'Từ này đã có trong khóa học.'
    if (!form.vi.trim()) errs.vi = 'Nhập nghĩa tiếng Việt.'
    if (!form.courseId) errs.courseId = 'Chọn khóa học.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]))
    if (form.id) { updateWord(form.id, payload); toast('Đã cập nhật từ vựng') } else { addWord(payload); toast(`Đã thêm “${payload.word}”`) }
    setForm(null)
  }

  return (
    <>
      <div className="table-toolbar wrap">
        <div className="top-search inline"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm từ hoặc nghĩa..." aria-label="Tìm từ vựng" /></div>
        <div className="toolbar-right">
          <select className="select" value={course} onChange={(e) => setCourse(e.target.value)} aria-label="Lọc theo khóa học">
            <option value="all">Mọi khóa học</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={() => { setErrors({}); setForm({ ...emptyWord, courseId: course === 'all' ? courses[0]?.id || '' : course }) }}><Plus size={15} /> Thêm từ</button>
        </div>
      </div>
      {list.length === 0 ? <EmptyState icon={BookText} title="Không có từ vựng" /> : (
        <div className="responsive-table">
          <table>
            <thead><tr><th>Từ vựng</th><th>Nghĩa</th><th>Ví dụ</th><th>Khóa học</th><th className="th-actions">Thao tác</th></tr></thead>
            <tbody>
              {list.map((w) => (
                <tr key={w.id}>
                  <td><b>{w.word}</b><small>{w.ipa} · {w.type}</small></td>
                  <td>{w.vi}</td>
                  <td className="wrap-cell">{w.example}</td>
                  <td>{courses.find((c) => c.id === w.courseId)?.title || '—'}</td>
                  <td className="row-actions">
                    <button className="icon-btn sm" onClick={() => speak(w.word)} aria-label="Phát âm"><Volume2 size={15} /></button>
                    <button className="icon-btn sm" onClick={() => { setErrors({}); setForm({ ...emptyWord, ...w }) }} aria-label="Sửa"><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" onClick={() => setDeleting(w)} aria-label="Xóa"><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Sửa từ vựng' : 'Thêm từ vựng'} size="lg"
        footer={<><button className="btn btn-outline" onClick={() => setForm(null)}>Hủy</button><button className="btn btn-primary" form="word-form">Lưu</button></>}>
        {form && (
          <form id="word-form" className="form-grid" onSubmit={save} noValidate>
            <Field label="Từ vựng" error={errors.word}><input value={form.word} onChange={set('word')} placeholder="effective" /></Field>
            <Field label="Phiên âm IPA"><input value={form.ipa} onChange={set('ipa')} placeholder="/ɪˈfektɪv/" /></Field>
            <Field label="Từ loại"><select value={form.type} onChange={set('type')}>{WORD_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Khóa học" error={errors.courseId}><select value={form.courseId} onChange={set('courseId')}><option value="">— Chọn —</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
            <Field label="Nghĩa tiếng Việt" error={errors.vi} full><input value={form.vi} onChange={set('vi')} placeholder="có hiệu quả" /></Field>
            <Field label="Câu ví dụ (EN)" full><input value={form.example} onChange={set('example')} /></Field>
            <Field label="Dịch câu ví dụ (VI)" full><input value={form.exampleVi} onChange={set('exampleVi')} /></Field>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} confirmLabel="Xóa" onConfirm={() => { deleteWord(deleting.id); toast('Đã xóa từ vựng', 'info') }}
        title="Xóa từ vựng?" message={`Từ “${deleting?.word}” sẽ bị xóa khỏi khóa học.`} />
    </>
  )
}

function QuestionBank() {
  const { quizzes, courses, saveQuestion, deleteQuestion, updateQuiz, addQuiz } = useData()
  const toast = useToast()
  const [quizId, setQuizId] = useState(quizzes[0]?.id || '')
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)
  const [newQuiz, setNewQuiz] = useState(null)
  const quiz = quizzes.find((q) => q.id === quizId) || quizzes[0]

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.question.trim().length < 5) errs.question = 'Câu hỏi quá ngắn.'
    const opts = form.options.map((o) => o.trim())
    if (opts.some((o) => !o)) errs.options = 'Nhập đủ 4 đáp án.'
    else if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) errs.options = 'Các đáp án không được trùng nhau.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    saveQuestion(quiz.id, { ...form, question: form.question.trim(), options: opts, explanation: form.explanation.trim() })
    toast(form.id ? 'Đã cập nhật câu hỏi' : 'Đã thêm câu hỏi')
    setForm(null)
  }

  const createQuiz = (e) => {
    e.preventDefault()
    if (!newQuiz.title.trim() || !newQuiz.courseId) return
    const id = addQuiz({ title: newQuiz.title.trim(), courseId: newQuiz.courseId, skill: newQuiz.skill || 'General', timeLimit: Number(newQuiz.timeLimit) || 0 })
    setQuizId(id)
    setNewQuiz(null)
    toast('Đã tạo bài kiểm tra mới')
  }

  return (
    <>
      <div className="table-toolbar wrap">
        <select className="select wide" value={quiz?.id || ''} onChange={(e) => setQuizId(e.target.value)} aria-label="Chọn bài kiểm tra">
          {quizzes.map((q) => <option key={q.id} value={q.id}>{q.title} ({q.questions.length} câu)</option>)}
        </select>
        <div className="toolbar-right">
          <button className="btn btn-outline btn-sm" onClick={() => setNewQuiz({ title: '', courseId: courses[0]?.id || '', skill: '', timeLimit: 10 })}><Plus size={15} /> Bài kiểm tra mới</button>
          {quiz && <button className="btn btn-primary btn-sm" onClick={() => { setErrors({}); setForm({ ...emptyQuestion, options: ['', '', '', ''] }) }}><Plus size={15} /> Thêm câu hỏi</button>}
        </div>
      </div>
      {quiz && (
        <div className="quiz-settings-row">
          <span className="muted small">Khóa học: <b>{courses.find((c) => c.id === quiz.courseId)?.title || '—'}</b></span>
          <label className="inline-field">Thời gian (phút, 0 = không giới hạn)
            <input type="number" min={0} max={120} value={quiz.timeLimit} onChange={(e) => updateQuiz(quiz.id, { timeLimit: Math.max(0, Number(e.target.value) || 0) })} />
          </label>
        </div>
      )}
      {!quiz || quiz.questions.length === 0 ? <EmptyState icon={ClipboardList} title="Chưa có câu hỏi" message="Thêm câu hỏi đầu tiên cho bài kiểm tra này." /> : (
        <div className="question-list">
          {quiz.questions.map((q, i) => (
            <div className="question-item" key={q.id}>
              <div className="question-item-head">
                <b>{i + 1}. {q.question}</b>
                <div className="row-actions">
                  <button className="icon-btn sm" onClick={() => { setErrors({}); setForm({ ...q, options: [...q.options] }) }} aria-label="Sửa"><Pencil size={15} /></button>
                  <button className="icon-btn sm danger" onClick={() => setDeleting(q)} aria-label="Xóa"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="question-options">
                {q.options.map((o, oi) => <span key={oi} className={oi === q.answer ? 'correct' : ''}>{oi === q.answer && <CheckCircle2 size={13} />}{String.fromCharCode(65 + oi)}. {o}</span>)}
              </div>
              {q.explanation && <small className="muted">💡 {q.explanation}</small>}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Sửa câu hỏi' : 'Thêm câu hỏi'} subtitle={quiz?.title} size="lg"
        footer={<><button className="btn btn-outline" onClick={() => setForm(null)}>Hủy</button><button className="btn btn-primary" form="question-form">Lưu câu hỏi</button></>}>
        {form && (
          <form id="question-form" className="form-grid" onSubmit={save} noValidate>
            <Field label="Câu hỏi" error={errors.question} full><textarea rows={2} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="She _____ English every day." /></Field>
            <div className="field field-full">
              <span className="field-label">Đáp án (chọn đáp án đúng)</span>
              {form.options.map((o, i) => (
                <div className="option-input" key={i}>
                  <input type="radio" name="correct" checked={form.answer === i} onChange={() => setForm({ ...form, answer: i })} aria-label={`Đáp án ${String.fromCharCode(65 + i)} đúng`} />
                  <span className="answer-letter">{String.fromCharCode(65 + i)}</span>
                  <input value={o} onChange={(e) => { const options = [...form.options]; options[i] = e.target.value; setForm({ ...form, options }) }} />
                </div>
              ))}
              {errors.options && <small className="field-error">{errors.options}</small>}
            </div>
            <Field label="Giải thích" full><textarea rows={2} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder="Giải thích vì sao đáp án đúng..." /></Field>
          </form>
        )}
      </Modal>

      <Modal open={!!newQuiz} onClose={() => setNewQuiz(null)} title="Tạo bài kiểm tra mới"
        footer={<><button className="btn btn-outline" onClick={() => setNewQuiz(null)}>Hủy</button><button className="btn btn-primary" form="quiz-form">Tạo</button></>}>
        {newQuiz && (
          <form id="quiz-form" className="form-grid" onSubmit={createQuiz}>
            <Field label="Tên bài kiểm tra" full><input required value={newQuiz.title} onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })} /></Field>
            <Field label="Khóa học"><select value={newQuiz.courseId} onChange={(e) => setNewQuiz({ ...newQuiz, courseId: e.target.value })}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
            <Field label="Kỹ năng"><input value={newQuiz.skill} onChange={(e) => setNewQuiz({ ...newQuiz, skill: e.target.value })} placeholder="Grammar" /></Field>
            <Field label="Thời gian (phút)"><input type="number" min={0} value={newQuiz.timeLimit} onChange={(e) => setNewQuiz({ ...newQuiz, timeLimit: e.target.value })} /></Field>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} confirmLabel="Xóa" onConfirm={() => { deleteQuestion(quiz.id, deleting.id); toast('Đã xóa câu hỏi', 'info') }}
        title="Xóa câu hỏi?" message="Câu hỏi sẽ bị xóa khỏi ngân hàng đề. Lịch sử làm bài cũ không bị ảnh hưởng." />
    </>
  )
}

export default function AdminContent() {
  useDocumentTitle('Nội dung học tập')
  const { vocabulary, quizzes } = useData()
  const [tab, setTab] = useState('vocab')
  return (
    <>
      <PageTitle eyebrow="CONTENT MANAGEMENT" title="Nội dung học tập" subtitle="Quản lý từ vựng và ngân hàng câu hỏi trắc nghiệm." />
      <div className="panel table-panel">
        <div className="table-toolbar">
          <Tabs value={tab} onChange={setTab} className="flat" tabs={[
            { value: 'vocab', label: 'Từ vựng', count: vocabulary.length },
            { value: 'quiz', label: 'Ngân hàng câu hỏi', count: quizzes.reduce((s, q) => s + q.questions.length, 0) },
          ]} />
        </div>
        {tab === 'vocab' ? <VocabularyManager /> : <QuestionBank />}
      </div>
    </>
  )
}
