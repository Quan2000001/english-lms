import { createContext, useContext, useEffect, useMemo } from 'react'
import { usePersistentState } from '../lib/storage'
import { addDays, dateKey, uid } from '../lib/format'
import { averageScore, courseProgress } from '../lib/learning'
import { DEMO_STUDENT_EMAIL } from '../data/people'
import { useData } from './DataContext'

/**
 * Tiến độ học tập của MỘT học sinh (lưu theo email):
 * completed  – { lessonId: ISO date }   bài đã hoàn thành
 * notes      – { key: text }            ghi chú / bài viết theo bài học
 * attempts   – [{ quizId, percent, ...}] lịch sử làm bài kiểm tra
 * savedWords – [wordId]                  sổ từ vựng cá nhân
 * activity   – { 'YYYY-MM-DD': minutes } thời gian học theo ngày
 * schedule   – [{ day, start, end, title, type }] lịch học tuần
 */
const ProgressContext = createContext(null)

const defaultSchedule = () => [
  { id: uid('ss'), day: 1, start: '19:00', end: '19:30', title: 'Vocabulary · Unit 8', type: 'Vocabulary' },
  { id: uid('ss'), day: 3, start: '19:00', end: '19:30', title: 'Grammar practice', type: 'Grammar' },
  { id: uid('ss'), day: 5, start: '19:30', end: '20:00', title: 'Listening practice', type: 'Listening' },
  { id: uid('ss'), day: 0, start: '09:00', end: '09:30', title: 'Weekly Quiz', type: 'Quiz' },
]

const emptyProgress = (dailyGoal) => ({ completed: {}, notes: {}, attempts: [], savedWords: [], activity: {}, schedule: defaultSchedule(), dailyGoal, done: {} })

function demoProgress(dailyGoal) {
  const ago = (n) => addDays(new Date(), -n)
  const activity = {}
  ;[20, 35, 30, 55, 40, 25].forEach((m, i) => { activity[dateKey(ago(6 - i))] = m })
  activity[dateKey(ago(9))] = 30
  activity[dateKey(ago(11))] = 45
  return {
    ...emptyProgress(dailyGoal),
    completed: { 'u8-l1': ago(5).toISOString(), 'u8-l2': ago(3).toISOString(), 'g9-l1': ago(2).toISOString() },
    attempts: [
      { id: uid('att'), quizId: 'q-g9-u7', score: 4, total: 5, percent: 80, date: ago(4).toISOString(), durationSec: 312, answers: {} },
    ],
    savedWords: ['w2', 'w6'],
    activity,
  }
}

export function ProgressProvider({ user, children }) {
  const { courses, settings, updateStudentByEmail, students } = useData()
  const [state, setState] = usePersistentState(`progress:${user.email}`, () =>
    user.email === DEMO_STUDENT_EMAIL ? demoProgress(settings.defaultDailyGoal) : emptyProgress(settings.defaultDailyGoal))

  const value = useMemo(() => {
    const logActivity = (minutes) => setState((s) => {
      const key = dateKey()
      return { ...s, activity: { ...s.activity, [key]: (s.activity[key] || 0) + Math.max(1, Math.round(minutes)) } }
    })

    return {
      ...state,
      isDone: (lessonId) => Boolean(state.completed[lessonId]),
      toggleComplete: (unit) => {
        const wasDone = Boolean(state.completed[unit.id])
        setState((s) => {
          const completed = { ...s.completed }
          if (completed[unit.id]) delete completed[unit.id]
          else completed[unit.id] = new Date().toISOString()
          return { ...s, completed }
        })
        if (!wasDone) logActivity(unit.minutes || 10)
        return !wasDone
      },
      saveNote: (key, text) => setState((s) => ({ ...s, notes: { ...s.notes, [key]: text } })),
      logActivity,
      recordAttempt: (attempt) => {
        setState((s) => ({ ...s, attempts: [{ ...attempt, id: uid('att'), date: new Date().toISOString() }, ...s.attempts] }))
        logActivity(attempt.durationSec / 60)
      },
      toggleWord: (wordId) => setState((s) => ({
        ...s,
        savedWords: s.savedWords.includes(wordId) ? s.savedWords.filter((w) => w !== wordId) : [...s.savedWords, wordId],
      })),
      addSession: (session) => setState((s) => ({ ...s, schedule: [...s.schedule, { ...session, id: uid('ss') }] })),
      updateSession: (id, patch) => setState((s) => ({ ...s, schedule: s.schedule.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeSession: (id) => setState((s) => ({ ...s, schedule: s.schedule.filter((x) => x.id !== id) })),
      // Đánh dấu buổi học trong lịch là đã xong cho tuần hiện tại (key = id + ngày).
      toggleSessionDone: (key) => setState((s) => {
        const done = { ...(s.done || {}) }
        if (done[key]) delete done[key]; else done[key] = true
        return { ...s, done }
      }),
      setDailyGoal: (dailyGoal) => setState((s) => ({ ...s, dailyGoal })),
      resetProgress: () => setState(emptyProgress(settings.defaultDailyGoal)),
    }
  }, [state, setState, settings.defaultDailyGoal])

  // Đồng bộ tiến độ tổng & điểm TB lên hồ sơ học sinh để Admin thấy số liệu thật.
  const published = courses.filter((c) => c.status === 'Published')
  const totals = published.reduce((acc, c) => { const p = courseProgress(c, state.completed); return { done: acc.done + p.done, total: acc.total + p.total } }, { done: 0, total: 0 })
  const overall = totals.total ? Math.round((totals.done / totals.total) * 100) : 0
  const avg = averageScore(state.attempts)
  const record = students.find((s) => s.email === user.email)
  useEffect(() => {
    if (!record) return
    const patch = {}
    if (record.progress !== overall) patch.progress = overall
    if (avg !== null && record.score !== avg) patch.score = avg
    if (record.lastActive?.slice(0, 10) !== new Date().toISOString().slice(0, 10)) patch.lastActive = new Date().toISOString()
    if (Object.keys(patch).length) updateStudentByEmail(user.email, patch)
  }, [record, overall, avg, user.email, updateStudentByEmail])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export const useProgress = () => {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>')
  return ctx
}
