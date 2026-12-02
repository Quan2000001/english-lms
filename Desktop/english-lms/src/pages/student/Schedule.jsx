import { useState } from 'react'
import { CalendarPlus, CheckCircle2, Circle, Clock3, Pencil, Trash2 } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { Field, PageTitle } from '../../components/ui'
import { ConfirmDialog, Modal } from '../../components/Modal'
import { LESSON_TYPES } from '../../data/courses'
import { typeIcon } from '../../lib/learning'
import { addDays, dateKey, pad2 } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

// Thứ tự hiển thị: Thứ Hai → Chủ Nhật (getDay: 1..6, 0)
const DAYS = [
  { value: 1, label: 'Thứ Hai', short: 'T2' }, { value: 2, label: 'Thứ Ba', short: 'T3' }, { value: 3, label: 'Thứ Tư', short: 'T4' },
  { value: 4, label: 'Thứ Năm', short: 'T5' }, { value: 5, label: 'Thứ Sáu', short: 'T6' }, { value: 6, label: 'Thứ Bảy', short: 'T7' },
  { value: 0, label: 'Chủ Nhật', short: 'CN' },
]
const empty = { day: 1, start: '19:00', end: '19:30', title: '', type: 'Vocabulary' }
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }

/** Ngày cụ thể trong tuần hiện tại (tuần bắt đầu từ Thứ Hai). */
function dateInThisWeek(weekday) {
  const today = new Date()
  const monday = addDays(today, -((today.getDay() + 6) % 7))
  return addDays(monday, (weekday + 6) % 7)
}

export default function SchedulePage() {
  useDocumentTitle('Lịch học')
  const { schedule, done = {}, addSession, updateSession, removeSession, toggleSessionDone } = useProgress()
  const toast = useToast()
  const [form, setForm] = useState(null) // null | { ...session }
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)
  const todayDow = new Date().getDay()

  const totalMinutes = schedule.reduce((s, x) => s + Math.max(0, toMin(x.end) - toMin(x.start)), 0)
  const weekKeys = schedule.map((s) => `${s.id}@${dateKey(dateInThisWeek(s.day))}`)
  const doneCount = weekKeys.filter((k) => done[k]).length

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.title.trim()) errs.title = 'Vui lòng nhập nội dung buổi học.'
    if (toMin(form.end) <= toMin(form.start)) errs.end = 'Giờ kết thúc phải sau giờ bắt đầu.'
    const overlap = schedule.find((s) => s.id !== form.id && s.day === Number(form.day) && toMin(form.start) < toMin(s.end) && toMin(s.start) < toMin(form.end))
    if (overlap) errs.start = `Trùng giờ với “${overlap.title}” (${overlap.start}–${overlap.end}).`
    setErrors(errs)
    if (Object.keys(errs).length) return
    const payload = { day: Number(form.day), start: form.start, end: form.end, title: form.title.trim(), type: form.type }
    if (form.id) { updateSession(form.id, payload); toast('Đã cập nhật buổi học') } else { addSession(payload); toast('Đã thêm buổi học vào lịch') }
    setForm(null)
  }

  const open = (session) => { setErrors({}); setForm(session ? { ...session } : { ...empty, day: todayDow }) }

  return (
    <>
      <PageTitle eyebrow="MY SCHEDULE" title="Lịch học" subtitle="Lập kế hoạch học tập đều đặn mỗi tuần."
        action={<button className="btn btn-primary" onClick={() => open(null)}><CalendarPlus size={16} /> Thêm buổi học</button>} />

      <div className="schedule-summary">
        <div className="panel mini-stat"><small>Buổi học / tuần</small><strong>{schedule.length}</strong></div>
        <div className="panel mini-stat"><small>Tổng thời gian</small><strong>{Math.floor(totalMinutes / 60)}h{pad2(totalMinutes % 60)}</strong></div>
        <div className="panel mini-stat"><small>Đã hoàn thành tuần này</small><strong>{doneCount}/{schedule.length}</strong></div>
      </div>

      <div className="week-grid">
        {DAYS.map((d) => {
          const sessions = schedule.filter((s) => s.day === d.value).sort((a, b) => toMin(a.start) - toMin(b.start))
          const date = dateInThisWeek(d.value)
          return (
            <div key={d.value} className={`day-column panel ${d.value === todayDow ? 'today' : ''}`}>
              <div className="day-head"><b>{d.label}</b><small>{pad2(date.getDate())}/{pad2(date.getMonth() + 1)}{d.value === todayDow ? ' · Hôm nay' : ''}</small></div>
              {sessions.length === 0 ? <button className="day-empty" onClick={() => { setErrors({}); setForm({ ...empty, day: d.value }) }}>+ Thêm</button> : sessions.map((s) => {
                const Icon = typeIcon(s.type)
                const key = `${s.id}@${dateKey(date)}`
                return (
                  <div key={s.id} className={`session-card ${done[key] ? 'is-done' : ''}`}>
                    <div className="session-top"><span className="schedule-icon sm"><Icon size={14} /></span><small><Clock3 size={11} /> {s.start}–{s.end}</small></div>
                    <b>{s.title}</b>
                    <div className="session-actions">
                      <button className="icon-btn sm" onClick={() => toggleSessionDone(key)} aria-label={done[key] ? 'Bỏ đánh dấu' : 'Đánh dấu đã học'} title={done[key] ? 'Bỏ đánh dấu' : 'Đánh dấu đã học'}>
                        {done[key] ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                      </button>
                      <button className="icon-btn sm" onClick={() => open(s)} aria-label="Sửa"><Pencil size={14} /></button>
                      <button className="icon-btn sm" onClick={() => setDeleting(s)} aria-label="Xóa"><Trash2 size={14} /></button>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Sửa buổi học' : 'Thêm buổi học'} subtitle="Buổi học sẽ lặp lại hằng tuần."
        footer={<><button className="btn btn-outline" onClick={() => setForm(null)}>Hủy</button><button className="btn btn-primary" form="session-form">Lưu</button></>}>
        {form && (
          <form id="session-form" className="form-grid" onSubmit={save}>
            <Field label="Nội dung buổi học" error={errors.title} full><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ví dụ: Ôn từ vựng Unit 8" /></Field>
            <Field label="Ngày trong tuần"><select value={form.day} onChange={(e) => setForm({ ...form, day: Number(e.target.value) })}>{DAYS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</select></Field>
            <Field label="Kỹ năng"><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{LESSON_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Bắt đầu" error={errors.start}><input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
            <Field label="Kết thúc" error={errors.end}><input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={() => { removeSession(deleting.id); toast('Đã xóa buổi học', 'info') }}
        title="Xóa buổi học?" message={`Buổi “${deleting?.title}” sẽ bị xóa khỏi lịch hằng tuần.`} confirmLabel="Xóa" />
    </>
  )
}
