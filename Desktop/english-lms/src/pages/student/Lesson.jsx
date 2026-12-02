import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BookmarkCheck, CheckCircle2, ChevronLeft, ChevronRight, CircleStop, ClipboardList, Clock3,
  Layers, Lightbulb, List, Mic2, Play, RotateCcw, Star, Volume2,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { BackLink, EmptyState, PageTitle, Tabs } from '../../components/ui'
import NotFound from '../NotFound'
import { getLessonContent } from '../../data/content'
import { bestAttempt, findLesson, typeIcon, vocabCheck } from '../../lib/learning'
import { formatClock, timeOf } from '../../lib/format'
import { canSpeak, speak, useRecorder } from '../../lib/media'
import { useDocumentTitle } from '../../lib/hooks'

/* ---------- Tab: Bài học ---------- */
function LessonContent({ unit, content, quiz, best }) {
  return (
    <>
      <div className="lesson-video-placeholder">
        <div className="video-play"><Play size={28} fill="currentColor" /></div>
        <span>ENGLISH HUB · {unit.type.toUpperCase()}</span>
        <small>Video bài giảng sẽ được cập nhật khi kết nối kho học liệu (Cloudflare R2)</small>
      </div>
      <h2>{unit.title}</h2>
      <p className="muted lesson-intro">{content.intro}</p>
      <div className="lesson-note">
        <b>Learning objectives – Mục tiêu bài học</b>
        <ul>{content.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
      </div>
      {content.sections.map((s) => (
        <div className="lesson-section" key={s.heading}>
          <h3>{s.heading}</h3>
          <p className="pre-line">{s.body}</p>
          {s.examples && (
            <ul className="example-list">
              {s.examples.map((ex) => (
                <li key={ex}>
                  <span>{ex}</span>
                  {canSpeak() && <button className="icon-btn sm" onClick={() => speak(ex)} aria-label="Nghe câu ví dụ"><Volume2 size={15} /></button>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      {quiz && (
        <div className="quiz-callout">
          <ClipboardList size={22} />
          <div><b>{quiz.title}</b><small>{quiz.questions.length} câu hỏi · {quiz.timeLimit ? `${quiz.timeLimit} phút` : 'Không giới hạn thời gian'}{best ? ` · Điểm cao nhất ${best.percent}%` : ''}</small></div>
          <Link to={`/examinations/${quiz.id}`} className="btn btn-primary btn-sm">{best ? 'Làm lại' : 'Làm bài'} <ArrowRight size={14} /></Link>
        </div>
      )}
    </>
  )
}

/* ---------- Tab: Từ vựng ---------- */
function VocabTab({ words, savedWords, toggleWord }) {
  const toast = useToast()
  const [mode, setMode] = useState('list')
  const [onlySaved, setOnlySaved] = useState(false)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const list = onlySaved ? words.filter((w) => savedWords.includes(w.id)) : words
  const card = list[Math.min(index, list.length - 1)]

  const say = (text) => { if (!speak(text)) toast('Trình duyệt không hỗ trợ phát âm.', 'error') }
  const go = (d) => { setFlipped(false); setIndex((i) => (i + d + list.length) % list.length) }

  useEffect(() => { setIndex(0); setFlipped(false) }, [onlySaved, mode])

  // Phím tắt cho flashcard: ← → chuyển thẻ, Space lật thẻ
  useEffect(() => {
    if (mode !== 'cards') return
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ') { e.preventDefault(); setFlipped((f) => !f) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!words.length) return <EmptyState title="Chưa có từ vựng" message="Bài học này chưa được gán từ vựng." />

  return (
    <>
      <div className="vocab-toolbar">
        <h2>Key vocabulary – Từ vựng trọng tâm</h2>
        <div className="segmented">
          <button className={mode === 'list' ? 'active' : ''} onClick={() => setMode('list')}><List size={15} /> Danh sách</button>
          <button className={mode === 'cards' ? 'active' : ''} onClick={() => setMode('cards')}><Layers size={15} /> Flashcard</button>
        </div>
      </div>
      <label className="check-label inline-check"><input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} /> Chỉ hiện từ đã lưu ({words.filter((w) => savedWords.includes(w.id)).length})</label>

      {list.length === 0 ? <EmptyState icon={Star} title="Chưa lưu từ nào" message="Bấm biểu tượng ngôi sao để thêm từ vào sổ từ vựng." /> : mode === 'list' ? (
        list.map((v) => (
          <div className="vocab-row" key={v.id}>
            <div>
              <b>{v.word}</b>
              <small>{v.ipa} · {v.type}</small>
              <p>{v.vi}</p>
              <em>{v.example}</em>
              <small>{v.exampleVi}</small>
            </div>
            <div className="vocab-actions">
              <button className="icon-btn" onClick={() => say(v.word)} aria-label={`Phát âm ${v.word}`}><Volume2 size={19} /></button>
              <button className={`icon-btn ${savedWords.includes(v.id) ? 'starred' : ''}`} onClick={() => toggleWord(v.id)} aria-label="Lưu từ">
                <Star size={19} fill={savedWords.includes(v.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="flashcard-wrap">
          <button className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label="Lật thẻ">
            <div className="flashcard-inner">
              <div className="flashcard-face front"><small>{card.type}</small><b>{card.word}</b><span>{card.ipa}</span><em>Bấm hoặc nhấn Space để lật thẻ</em></div>
              <div className="flashcard-face back"><b>{card.vi}</b><span>{card.example}</span><small>{card.exampleVi}</small></div>
            </div>
          </button>
          <div className="flashcard-controls">
            <button className="icon-btn" onClick={() => go(-1)} aria-label="Thẻ trước"><ChevronLeft size={20} /></button>
            <span className="muted small">{Math.min(index, list.length - 1) + 1} / {list.length}</span>
            <button className="icon-btn" onClick={() => go(1)} aria-label="Thẻ sau"><ChevronRight size={20} /></button>
            <span className="divider-v" />
            <button className="icon-btn" onClick={() => say(card.word)} aria-label="Phát âm"><Volume2 size={18} /></button>
            <button className={`icon-btn ${savedWords.includes(card.id) ? 'starred' : ''}`} onClick={() => toggleWord(card.id)} aria-label="Lưu từ"><Star size={18} fill={savedWords.includes(card.id) ? 'currentColor' : 'none'} /></button>
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- Tab: Luyện tập ---------- */
function QuickCheck({ questions, onAllCorrect }) {
  const [answers, setAnswers] = useState({})
  const correct = questions.filter((q, i) => answers[i] === q.answer).length
  const finished = Object.keys(answers).length === questions.length
  const notified = useRef(false)
  useEffect(() => {
    if (finished && correct === questions.length && !notified.current) { notified.current = true; onAllCorrect?.() }
  }, [finished, correct, questions.length, onAllCorrect])

  return (
    <div className="quick-check">
      {questions.map((q, qi) => (
        <div className="check-question" key={q.q}>
          <b>{qi + 1}. {q.q}</b>
          <div className="check-options">
            {q.options.map((o, oi) => {
              const picked = answers[qi] === oi
              const reveal = answers[qi] !== undefined
              const cls = reveal ? (oi === q.answer ? 'correct' : picked ? 'incorrect' : 'faded') : ''
              return <button key={o} disabled={reveal} className={`check-option ${cls}`} onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}>{String.fromCharCode(65 + oi)}. {o}</button>
            })}
          </div>
        </div>
      ))}
      {finished && (
        <div className={`check-summary ${correct === questions.length ? 'good' : ''}`}>
          <span>Bạn trả lời đúng <b>{correct}/{questions.length}</b> câu.</span>
          <button className="btn btn-outline btn-sm" onClick={() => { setAnswers({}); notified.current = false }}><RotateCcw size={14} /> Làm lại</button>
        </div>
      )}
    </div>
  )
}

function SpeakingPractice({ unit }) {
  const rec = useRecorder(120)
  const [checks, setChecks] = useState({})
  const criteria = ['Trả lời đúng trọng tâm câu hỏi', 'Có ít nhất một lý do / ví dụ', 'Phát âm rõ ràng, không ngập ngừng quá lâu', 'Dùng từ vựng của bài học']
  return (
    <>
      <h2>Speaking practice – Luyện nói</h2>
      <p className="muted">Đọc câu hỏi, chuẩn bị 30 giây rồi ghi âm câu trả lời (tối đa 2 phút).</p>
      <div className="practice-prompt">
        {unit.prompt || 'Talk about the topic of this lesson.'}
        {canSpeak() && <button className="icon-btn" onClick={() => speak(unit.prompt || '')} aria-label="Nghe câu hỏi"><Volume2 size={19} /></button>}
      </div>
      {unit.hint && <p className="hint-line"><Lightbulb size={16} /> Gợi ý: {unit.hint}</p>}

      <div className={`recorder ${rec.status}`}>
        {rec.status === 'recording' ? (
          <button className="btn btn-danger" onClick={rec.stop}><CircleStop size={17} /> Dừng ghi âm</button>
        ) : (
          <button className="btn btn-primary" onClick={rec.start}><Mic2 size={17} /> {rec.status === 'done' ? 'Ghi âm lại' : 'Bắt đầu ghi âm'}</button>
        )}
        <span className="rec-timer">{rec.status === 'recording' && <i className="rec-dot" />}{formatClock(rec.seconds)} / 02:00</span>
        {rec.status === 'done' && <button className="btn btn-outline btn-sm" onClick={rec.reset}><RotateCcw size={14} /> Xóa</button>}
      </div>
      {rec.error && <div className="form-error">{rec.error}</div>}
      {rec.audioUrl && (
        <div className="playback">
          <b>Nghe lại bài nói của bạn</b>
          <audio controls src={rec.audioUrl} />
          <div className="self-check">
            <b>Tự đánh giá</b>
            {criteria.map((c) => <label key={c} className="check-label"><input type="checkbox" checked={!!checks[c]} onChange={(e) => setChecks((s) => ({ ...s, [c]: e.target.checked }))} /> {c}</label>)}
            <small className="muted">Đạt {Object.values(checks).filter(Boolean).length}/{criteria.length} tiêu chí</small>
          </div>
        </div>
      )}
      <p className="muted tiny">Bản ghi chỉ lưu tạm trên trình duyệt của bạn, không được tải lên máy chủ.</p>
    </>
  )
}

function WritingPractice({ unit, value, onSave }) {
  const [text, setText] = useState(value || '')
  const [savedAt, setSavedAt] = useState(null)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const range = unit.prompt?.match(/(\d+)\s*[–-]\s*(\d+)/)
  const [min, max] = range ? [Number(range[1]), Number(range[2])] : [0, 0]

  // Tự động lưu bản nháp sau 800ms ngừng gõ
  useEffect(() => {
    if (text === (value || '')) return
    const t = setTimeout(() => { onSave(text); setSavedAt(new Date().toISOString()) }, 800)
    return () => clearTimeout(t)
  }, [text]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <h2>Writing practice – Luyện viết</h2>
      <div className="practice-prompt small">{unit.prompt || 'Write a short paragraph about the topic of this lesson.'}</div>
      <textarea className="writing-area" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Bắt đầu viết bằng tiếng Anh..." />
      <div className="writing-meta">
        <span className={min && (words < min || words > max) ? 'text-warning' : min ? 'text-success' : ''}>{words} từ{min ? ` (yêu cầu ${min}–${max})` : ''}</span>
        <span className="muted">{savedAt ? `Đã tự động lưu lúc ${timeOf(savedAt)}` : value ? 'Bản nháp đã lưu' : 'Bản nháp được lưu tự động'}</span>
      </div>
    </>
  )
}

/* ---------- Trang bài học ---------- */
export default function LessonPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { courses, vocabulary, quizzes } = useData()
  const progress = useProgress()
  const found = findLesson(courses.filter((c) => c.status === 'Published'), id)
  const [tab, setTab] = useState('lesson')
  const [note, setNote] = useState(progress.notes[id] || '')
  const [noteSaved, setNoteSaved] = useState(null)
  useDocumentTitle(found?.unit.title)

  useEffect(() => { setTab('lesson'); setNote(progress.notes[id] || ''); setNoteSaved(null) }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const words = useMemo(() => (found ? vocabulary.filter((w) => w.courseId === found.course.id) : []), [found?.course.id, vocabulary]) // eslint-disable-line react-hooks/exhaustive-deps
  const content = found ? getLessonContent(found.unit) : null
  const checkQuestions = useMemo(() => {
    if (!found) return []
    return content.check || (words.length >= 4 ? vocabCheck(words, vocabulary, found.unit.id) : [])
  }, [found?.unit.id, words, vocabulary]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!found) return <NotFound home="/courses" title="Không tìm thấy bài học" message="Bài học không tồn tại hoặc khóa học chưa được xuất bản." />

  const { course, unit, index } = found
  const prev = course.units[index - 1]
  const next = course.units[index + 1]
  const done = progress.isDone(unit.id)
  const quiz = unit.quizId ? quizzes.find((q) => q.id === unit.quizId) : null
  const best = quiz ? bestAttempt(progress.attempts, quiz.id) : null
  const doneCount = course.units.filter((u) => progress.completed[u.id]).length

  const toggle = () => {
    const nowDone = progress.toggleComplete(unit)
    toast(nowDone ? `Đã hoàn thành “${unit.title}” (+${unit.minutes} phút học)` : 'Đã bỏ đánh dấu hoàn thành', nowDone ? 'success' : 'info')
  }
  const saveNote = () => { progress.saveNote(unit.id, note); setNoteSaved(new Date().toISOString()); toast('Đã lưu ghi chú') }

  const practiceLabel = unit.type === 'Speaking' ? 'Luyện nói' : unit.type === 'Writing' ? 'Luyện viết' : 'Tự kiểm tra'

  return (
    <>
      <BackLink to={`/courses/${course.id}`}><ArrowLeft size={16} /> Quay lại nội dung khóa học</BackLink>
      <PageTitle eyebrow={`${course.grade.toUpperCase()} · BÀI ${index + 1}/${course.units.length}`} title={unit.title} subtitle={`${course.title} · ${course.subtitle}`}
        action={<button className={`btn ${done ? 'btn-success' : 'btn-primary'}`} onClick={toggle}><CheckCircle2 size={16} /> {done ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button>} />

      <div className="lesson-layout">
        <section className="panel lesson-main">
          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'lesson', label: 'Bài học' },
            { value: 'vocab', label: 'Từ vựng', count: words.length },
            { value: 'practice', label: practiceLabel },
          ]} />

          {tab === 'lesson' && <LessonContent unit={unit} content={content} quiz={quiz} best={best} />}
          {tab === 'vocab' && <VocabTab words={words} savedWords={progress.savedWords} toggleWord={progress.toggleWord} />}
          {tab === 'practice' && (
            unit.type === 'Speaking' ? <SpeakingPractice key={unit.id} unit={unit} />
              : unit.type === 'Writing' ? <WritingPractice key={unit.id} unit={unit} value={progress.notes[`${unit.id}:writing`]} onSave={(t) => progress.saveNote(`${unit.id}:writing`, t)} />
                : checkQuestions.length ? (
                  <>
                    <h2>Quick check – Tự kiểm tra nhanh</h2>
                    <p className="muted">Chọn đáp án, hệ thống sẽ cho biết đúng/sai ngay lập tức.</p>
                    <QuickCheck key={unit.id} questions={checkQuestions} onAllCorrect={() => !done && toast('Chính xác tất cả! Bạn có thể đánh dấu hoàn thành bài học.', 'info')} />
                  </>
                ) : <EmptyState title="Chưa có bài luyện tập" message="Bài học này chưa có câu hỏi tự kiểm tra." />
          )}

          <div className="lesson-pager">
            {prev ? <button className="btn btn-outline" onClick={() => navigate(`/lessons/${prev.id}`)}><ArrowLeft size={15} /> <span className="pager-text">{prev.title}</span></button> : <span />}
            {next ? (
              <button className="btn btn-primary" onClick={() => { if (!done) { progress.toggleComplete(unit); toast(`Đã hoàn thành “${unit.title}”`) } navigate(`/lessons/${next.id}`) }}>
                <span className="pager-text">{done ? 'Bài tiếp theo' : 'Hoàn thành & tiếp tục'}</span> <ArrowRight size={15} />
              </button>
            ) : <Link to={`/courses/${course.id}`} className="btn btn-outline">Về trang khóa học</Link>}
          </div>
        </section>

        <aside className="lesson-aside-stack">
          <div className="panel lesson-aside">
            <h3>Thông tin bài học</h3>
            <div className="side-stat"><span>Loại bài</span><b>{unit.type}</b></div>
            <div className="side-stat"><span>Thời lượng</span><b><Clock3 size={12} /> {unit.minutes} phút</b></div>
            <div className="side-stat"><span>Trạng thái</span><b className={done ? 'text-success' : ''}>{done ? 'Hoàn thành' : 'Chưa hoàn thành'}</b></div>
            <div className="side-stat"><span>Từ đã lưu</span><b><BookmarkCheck size={12} /> {words.filter((w) => progress.savedWords.includes(w.id)).length}/{words.length}</b></div>
          </div>
          <div className="panel lesson-aside">
            <h3>Ghi chú cá nhân</h3>
            <textarea placeholder="Ghi lại những điều bạn muốn nhớ..." rows="5" value={note} onChange={(e) => { setNote(e.target.value); setNoteSaved(null) }} />
            <button className="btn btn-outline btn-full" onClick={saveNote} disabled={note === (progress.notes[unit.id] || '')}>
              {noteSaved ? `Đã lưu lúc ${timeOf(noteSaved)}` : note === (progress.notes[unit.id] || '') && note ? 'Đã lưu ghi chú' : 'Lưu ghi chú'}
            </button>
          </div>
          <div className="panel lesson-aside">
            <h3>Nội dung khóa học <small className="muted">({doneCount}/{course.units.length})</small></h3>
            <div className="playlist">
              {course.units.map((u, i) => {
                const Icon = typeIcon(u.type)
                return (
                  <Link key={u.id} to={`/lessons/${u.id}`} className={`playlist-item ${u.id === unit.id ? 'current' : ''}`}>
                    <span className={`unit-status sm ${progress.completed[u.id] ? 'done' : ''}`}>{progress.completed[u.id] ? <CheckCircle2 size={14} /> : i + 1}</span>
                    <span className="playlist-title">{u.title}</span>
                    <Icon size={14} />
                  </Link>
                )
              })}
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
