import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, Flag, RotateCcw, Timer, Trophy, XCircle } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { BackLink, PageTitle, ProgressBar, ProgressRing } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import NotFound from '../NotFound'
import { bestAttempt } from '../../lib/learning'
import { formatClock } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

function Intro({ quiz, best, attemptsCount, passMark, canStart, onStart }) {
  return (
    <div className="quiz-intro">
      <div className="result-medal blue"><CircleHelp size={34} /></div>
      <h2>{quiz.title}</h2>
      <p className="muted">{quiz.skill}</p>
      <div className="intro-facts">
        <div><strong>{quiz.questions.length}</strong><small>câu hỏi</small></div>
        <div><strong>{quiz.timeLimit || '∞'}</strong><small>{quiz.timeLimit ? 'phút' : 'thời gian'}</small></div>
        <div><strong>{passMark}%</strong><small>điểm đạt</small></div>
      </div>
      {best && <p className="muted small">Điểm cao nhất của bạn: <b>{best.percent}%</b> ({attemptsCount} lượt làm)</p>}
      {canStart
        ? <button className="btn btn-primary" onClick={onStart}>{best ? 'Làm lại bài kiểm tra' : 'Bắt đầu làm bài'} <ArrowRight size={16} /></button>
        : <p className="form-error">Hệ thống không cho phép làm lại bài kiểm tra này.</p>}
    </div>
  )
}

function Result({ quiz, answers, durationSec, passMark, showExplanations, allowRetake, onRetry }) {
  const score = quiz.questions.filter((q, i) => answers[i] === q.answer).length
  const percent = Math.round((score / quiz.questions.length) * 100)
  const pass = percent >= passMark
  const [filter, setFilter] = useState('all')
  const list = quiz.questions.map((q, i) => ({ q, i, ok: answers[i] === q.answer })).filter((x) => filter === 'all' || (filter === 'wrong' ? !x.ok : x.ok))

  return (
    <div className="quiz-result">
      <ProgressRing value={percent} size={120} stroke={11} color={pass ? '#1b9b70' : '#e6a744'}><strong>{percent}%</strong><small>{score}/{quiz.questions.length}</small></ProgressRing>
      <span className="eyebrow">QUIZ COMPLETED</span>
      <h2>{pass ? 'Chúc mừng, bạn đã đạt! 🎉' : 'Chưa đạt – cố gắng thêm nhé!'}</h2>
      <p>Bạn trả lời đúng {score}/{quiz.questions.length} câu trong {formatClock(durationSec)}. Điểm đạt yêu cầu: {passMark}%.</p>
      <div className="result-actions">
        {allowRetake && <button className="btn btn-primary" onClick={onRetry}><RotateCcw size={15} /> Làm lại</button>}
        <Link to="/examinations" className="btn btn-outline">Danh sách bài kiểm tra</Link>
      </div>
      <div className="review-head">
        <b>Xem lại đáp án</b>
        <div className="segmented">
          {[['all', 'Tất cả'], ['wrong', 'Câu sai'], ['right', 'Câu đúng']].map(([v, l]) => <button key={v} className={filter === v ? 'active' : ''} onClick={() => setFilter(v)}>{l}</button>)}
        </div>
      </div>
      {list.map(({ q, i, ok }) => (
        <div className={`answer-review ${ok ? 'is-correct' : 'is-wrong'}`} key={q.id || i}>
          <b>{ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />} {i + 1}. {q.question}</b>
          <span className={ok ? 'correct' : 'incorrect'}>
            {answers[i] === undefined ? 'Bỏ trống' : `Bạn chọn: ${q.options[answers[i]]}`}{!ok && ` · Đáp án đúng: ${q.options[q.answer]}`}
          </span>
          {showExplanations && q.explanation && <small>{q.explanation}</small>}
        </div>
      ))}
    </div>
  )
}

export default function QuizPlayer() {
  const { quizId } = useParams()
  const { quizzes, courses, settings } = useData()
  const progress = useProgress()
  const toast = useToast()
  const quiz = quizzes.find((q) => q.id === quizId && courses.some((c) => c.id === q.courseId && c.status === 'Published'))
  useDocumentTitle(quiz?.title)

  const [phase, setPhase] = useState('intro') // intro | playing | result
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flags, setFlags] = useState({})
  const [elapsed, setElapsed] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const submittedRef = useRef(false)

  const total = quiz?.questions.length || 0
  const limitSec = (quiz?.timeLimit || 0) * 60
  const remaining = limitSec ? Math.max(0, limitSec - elapsed) : null

  const submit = useCallback((auto = false) => {
    if (!quiz || submittedRef.current) return
    submittedRef.current = true
    const score = quiz.questions.filter((q, i) => answers[i] === q.answer).length
    const percent = Math.round((score / total) * 100)
    progress.recordAttempt({ quizId: quiz.id, score, total, percent, durationSec: Math.max(elapsed, 1), answers })
    setPhase('result')
    window.scrollTo(0, 0)
    if (auto) toast('Hết giờ! Bài làm đã được nộp tự động.', 'info')
  }, [quiz, answers, total, elapsed, progress, toast])

  // Đồng hồ
  useEffect(() => {
    if (phase !== 'playing') return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [phase])

  // Tự nộp khi hết giờ
  useEffect(() => { if (phase === 'playing' && remaining === 0) submit(true) }, [phase, remaining, submit])

  // Phím tắt: 1-4 / A-D chọn đáp án, ← → chuyển câu
  useEffect(() => {
    if (phase !== 'playing' || confirm) return
    const onKey = (e) => {
      const n = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase())
      if (n >= 0 && n < quiz.questions[index].options.length) setAnswers((a) => ({ ...a, [index]: n }))
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, total - 1))
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [phase, confirm, index, quiz, total])

  // Cảnh báo khi rời trang đang làm bài
  useEffect(() => {
    if (phase !== 'playing') return
    const onUnload = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [phase])

  if (!quiz || total === 0) return <NotFound home="/examinations" title="Không tìm thấy bài kiểm tra" message="Bài kiểm tra không tồn tại hoặc chưa có câu hỏi." />

  const start = () => { setAnswers({}); setFlags({}); setIndex(0); setElapsed(0); submittedRef.current = false; setPhase('playing') }
  const q = quiz.questions[index]
  const answered = Object.keys(answers).length
  const best = bestAttempt(progress.attempts, quiz.id)
  const attemptsCount = progress.attempts.filter((a) => a.quizId === quiz.id).length
  const course = courses.find((c) => c.id === quiz.courseId)

  return (
    <>
      <BackLink to="/examinations"><ArrowLeft size={16} /> Danh sách bài kiểm tra</BackLink>
      <PageTitle eyebrow={`ASSESSMENT · ${course?.grade.toUpperCase()}`} title={quiz.title} subtitle="Kiểm tra kiến thức và củng cố những gì bạn đã học." />
      <div className="quiz-layout">
        <section className="panel quiz-panel">
          {phase === 'intro' && <Intro quiz={quiz} best={best} attemptsCount={attemptsCount} passMark={settings.passMark} canStart={settings.allowRetake || !best} onStart={start} />}

          {phase === 'playing' && (
            <>
              <div className="quiz-top">
                <span className="tag tag-blue">{quiz.skill.toUpperCase()}</span>
                <span className="muted tiny">Câu {index + 1} / {total}</span>
              </div>
              <ProgressBar value={(answered / total) * 100} label="Số câu đã trả lời" />
              <div className="question-head">
                <h2>{q.question}</h2>
                <button className={`flag-btn ${flags[index] ? 'on' : ''}`} onClick={() => setFlags((f) => ({ ...f, [index]: !f[index] }))} aria-pressed={!!flags[index]}>
                  <Flag size={15} fill={flags[index] ? 'currentColor' : 'none'} /> {flags[index] ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}
                </button>
              </div>
              <p className="muted">Chọn một đáp án đúng nhất. (Phím tắt: 1–4 hoặc A–D, ← → để chuyển câu)</p>
              <div className="answer-list" role="radiogroup">
                {q.options.map((o, i) => (
                  <button key={i} role="radio" aria-checked={answers[index] === i} onClick={() => setAnswers((a) => ({ ...a, [index]: i }))} className={`answer-option ${answers[index] === i ? 'chosen' : ''}`}>
                    <span className="answer-letter">{String.fromCharCode(65 + i)}</span>{o}{answers[index] === i && <CheckCircle2 size={18} />}
                  </button>
                ))}
              </div>
              <div className="quiz-footer">
                <button className="btn btn-outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}><ArrowLeft size={15} /> Câu trước</button>
                {index < total - 1
                  ? <button className="btn btn-primary" onClick={() => setIndex((i) => i + 1)}>Câu tiếp theo <ArrowRight size={15} /></button>
                  : <button className="btn btn-primary" onClick={() => setConfirm(true)}>Nộp bài <CheckCircle2 size={16} /></button>}
              </div>
            </>
          )}

          {phase === 'result' && (
            <Result quiz={quiz} answers={answers} durationSec={elapsed} passMark={settings.passMark}
              showExplanations={settings.showExplanations} allowRetake={settings.allowRetake} onRetry={start} />
          )}
        </section>

        <aside className="panel quiz-aside">
          {phase === 'playing' ? (
            <>
              <div className={`quiz-timer ${remaining !== null && remaining <= 60 ? 'urgent' : ''}`}>
                <Timer size={20} />
                <div><small>{remaining !== null ? 'Thời gian còn lại' : 'Thời gian đã làm'}</small><strong>{formatClock(remaining ?? elapsed)}</strong></div>
              </div>
              <div className="side-divider" />
              <h3>Danh sách câu hỏi</h3>
              <div className="question-nav">
                {quiz.questions.map((_, i) => (
                  <button key={i} onClick={() => setIndex(i)} aria-label={`Câu ${i + 1}`}
                    className={`qnav ${i === index ? 'current' : ''} ${answers[i] !== undefined ? 'answered' : ''} ${flags[i] ? 'flagged' : ''}`}>{i + 1}</button>
                ))}
              </div>
              <div className="qnav-legend"><span><i className="answered" /> Đã trả lời</span><span><i className="flagged" /> Đánh dấu</span><span><i /> Chưa làm</span></div>
              <div className="side-divider" />
              <div className="side-stat"><span>Đã trả lời</span><b>{answered}/{total}</b></div>
              <button className="btn btn-primary btn-full" onClick={() => setConfirm(true)}>Nộp bài</button>
            </>
          ) : (
            <>
              {phase === 'result' ? <Trophy size={25} /> : <CircleHelp size={25} />}
              <h3>Hướng dẫn làm bài</h3>
              <p>Đọc kỹ câu hỏi và chọn một đáp án. Bạn có thể đánh dấu câu hỏi để xem lại và chuyển qua lại giữa các câu trước khi nộp bài.</p>
              {quiz.timeLimit > 0 && <p>Khi hết thời gian, bài làm sẽ được nộp tự động.</p>}
              <div className="side-divider" />
              <div className="side-stat"><span>Số câu hỏi</span><b>{total}</b></div>
              <div className="side-stat"><span>Thời gian</span><b>{quiz.timeLimit ? `${quiz.timeLimit} phút` : 'Không giới hạn'}</b></div>
              <div className="side-stat"><span>Điểm đạt</span><b>{settings.passMark}%</b></div>
              <div className="side-stat"><span>Làm lại</span><b>{settings.allowRetake ? 'Được phép' : 'Không'}</b></div>
            </>
          )}
        </aside>
      </div>

      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={() => submit(false)} tone="primary" confirmLabel="Nộp bài"
        title="Nộp bài kiểm tra?"
        message={answered < total
          ? `Bạn còn ${total - answered} câu chưa trả lời${Object.values(flags).some(Boolean) ? ' và có câu đang được đánh dấu xem lại' : ''}. Bạn có chắc muốn nộp bài?`
          : 'Bạn đã trả lời tất cả câu hỏi. Sau khi nộp, bạn sẽ xem được kết quả và giải thích đáp án.'} />
    </>
  )
}
