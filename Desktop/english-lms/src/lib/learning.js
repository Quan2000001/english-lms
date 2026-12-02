import { BookOpen, BookText, ClipboardList, FileText, Headphones, Mic2, PenLine, Play } from 'lucide-react'
import { addDays, dateKey, daysBetween } from './format'

export const TYPE_META = {
  'Video lesson': { icon: Play, label: 'Video', skill: 'Video' },
  Vocabulary: { icon: BookText, label: 'Từ vựng', skill: 'Vocabulary' },
  Grammar: { icon: BookOpen, label: 'Ngữ pháp', skill: 'Grammar' },
  Reading: { icon: FileText, label: 'Đọc hiểu', skill: 'Reading' },
  Listening: { icon: Headphones, label: 'Nghe hiểu', skill: 'Listening' },
  Speaking: { icon: Mic2, label: 'Luyện nói', skill: 'Speaking' },
  Writing: { icon: PenLine, label: 'Luyện viết', skill: 'Writing' },
  Quiz: { icon: ClipboardList, label: 'Kiểm tra', skill: 'Quiz' },
}
export const typeIcon = (type) => (TYPE_META[type] || TYPE_META.Vocabulary).icon

export const courseMinutes = (course) => course.units.reduce((s, u) => s + (Number(u.minutes) || 0), 0)

export function courseProgress(course, completed) {
  const total = course.units.length
  const done = course.units.filter((u) => completed[u.id]).length
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
}

export function courseState(course, completed) {
  const { done, total } = courseProgress(course, completed)
  if (total > 0 && done === total) return 'completed'
  if (done > 0) return 'in-progress'
  return 'not-started'
}

/** Bài học tiếp theo nên học: bài đầu tiên chưa hoàn thành, ưu tiên khóa học đang học dở. */
export function nextLesson(courses, completed) {
  const rank = { 'in-progress': 0, 'not-started': 1, completed: 2 }
  const ordered = [...courses].sort((a, b) => rank[courseState(a, completed)] - rank[courseState(b, completed)])
  for (const course of ordered) {
    const unit = course.units.find((u) => !completed[u.id])
    if (unit) return { course, unit }
  }
  return null
}

export function findLesson(courses, lessonId) {
  for (const course of courses) {
    const index = course.units.findIndex((u) => u.id === lessonId)
    if (index >= 0) return { course, unit: course.units[index], index }
  }
  return null
}

/** Số ngày học liên tiếp, tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học). */
export function calcStreak(activity) {
  let day = new Date()
  if (!activity[dateKey(day)]) day = addDays(day, -1)
  let streak = 0
  while (activity[dateKey(day)] > 0) {
    streak += 1
    day = addDays(day, -1)
  }
  return streak
}

export function lastDays(activity, count = 7, offset = 0) {
  return Array.from({ length: count }, (_, i) => {
    const d = addDays(new Date(), -(count - 1 - i) - offset)
    return { date: d, key: dateKey(d), minutes: activity[dateKey(d)] || 0 }
  })
}

export function bestAttempt(attempts, quizId) {
  return attempts.filter((a) => a.quizId === quizId).reduce((best, a) => (!best || a.percent > best.percent ? a : best), null)
}

export function averageScore(attempts) {
  if (!attempts.length) return null
  return Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length)
}

/** Trạng thái bài tập dựa trên tiến độ thật của học sinh. */
export function assignmentStatus(assignment, { completed, attempts }, passMark) {
  const due = addDays(new Date(), assignment.dueInDays)
  const daysLeft = daysBetween(new Date(), due)
  let status = 'todo'
  let result = null
  if (assignment.quizId) {
    const best = bestAttempt(attempts, assignment.quizId)
    if (best) { status = best.percent >= passMark ? 'done' : 'retry'; result = `${best.percent}%` }
  } else if (assignment.lessonId && completed[assignment.lessonId]) {
    status = 'done'
  }
  if (status !== 'done' && daysLeft < 0) status = 'overdue'
  return { due, daysLeft, status, result }
}

export const ASSIGNMENT_STATUS = {
  todo: { label: 'Chưa hoàn thành', className: 'pending' },
  retry: { label: 'Chưa đạt – làm lại', className: 'warning' },
  overdue: { label: 'Quá hạn', className: 'danger' },
  done: { label: 'Đã hoàn thành', className: 'active-status' },
}

/** Trộn mảng có seed cố định, dùng để tạo câu hỏi luyện tập ổn định giữa các lần render. */
export function seededShuffle(list, seedText) {
  let seed = [...seedText].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Tạo câu hỏi tự kiểm tra từ vựng: “word” nghĩa là gì? */
export function vocabCheck(words, allWords, seed) {
  return seededShuffle(words, seed).slice(0, 3).map((w) => {
    const distractors = seededShuffle(allWords.filter((x) => x.id !== w.id), seed + w.id).slice(0, 3).map((x) => x.vi)
    const options = seededShuffle([w.vi, ...distractors], w.word)
    return { q: `“${w.word}” có nghĩa là gì?`, options, answer: options.indexOf(w.vi) }
  })
}
