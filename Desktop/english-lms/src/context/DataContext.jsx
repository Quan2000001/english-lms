import { createContext, useContext, useMemo } from 'react'
import { usePersistentState } from '../lib/storage'
import { uid } from '../lib/format'
import { seedCourses } from '../data/courses'
import { seedVocabulary } from '../data/vocabulary'
import { seedQuizzes } from '../data/quizzes'
import { defaultSettings, seedStudents } from '../data/people'

/**
 * Dữ liệu dùng chung của hệ thống (do Admin quản lý): học sinh, khóa học, từ vựng, ngân hàng câu hỏi, cài đặt.
 * Ở bản MVP lưu trong LocalStorage; khi có backend chỉ cần thay các hàm bên dưới bằng lời gọi API.
 */
const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [students, setStudents] = usePersistentState('students', seedStudents)
  const [courses, setCourses] = usePersistentState('courses', seedCourses)
  const [vocabulary, setVocabulary] = usePersistentState('vocabulary', seedVocabulary)
  const [quizzes, setQuizzes] = usePersistentState('quizzes', seedQuizzes)
  const [settings, setSettings] = usePersistentState('settings', defaultSettings)

  const value = useMemo(() => {
    const patchCourse = (courseId, fn) => setCourses((list) => list.map((c) => (c.id === courseId ? fn(c) : c)))
    const patchQuiz = (quizId, fn) => setQuizzes((list) => list.map((q) => (q.id === quizId ? fn(q) : q)))

    return {
      students, courses, vocabulary, quizzes, settings: { ...defaultSettings, ...settings },

      // Học sinh
      addStudent: (s) => setStudents((l) => [{ progress: 0, score: 0, status: 'Pending', ...s, id: uid('s'), joinedAt: new Date().toISOString(), lastActive: new Date().toISOString() }, ...l]),
      updateStudent: (id, patch) => setStudents((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s))),
      updateStudentByEmail: (email, patch) => setStudents((l) => l.map((s) => (s.email === email ? { ...s, ...patch } : s))),
      deleteStudent: (id) => setStudents((l) => l.filter((s) => s.id !== id)),

      // Khóa học & bài học
      addCourse: (c) => { const id = uid('c'); setCourses((l) => [...l, { units: [], ...c, id }]); return id },
      updateCourse: (id, patch) => patchCourse(id, (c) => ({ ...c, ...patch })),
      deleteCourse: (id) => setCourses((l) => l.filter((c) => c.id !== id)),
      addLesson: (courseId, lesson) => patchCourse(courseId, (c) => ({ ...c, units: [...c.units, { ...lesson, id: uid('l') }] })),
      updateLesson: (courseId, lessonId, patch) => patchCourse(courseId, (c) => ({ ...c, units: c.units.map((u) => (u.id === lessonId ? { ...u, ...patch } : u)) })),
      deleteLesson: (courseId, lessonId) => patchCourse(courseId, (c) => ({ ...c, units: c.units.filter((u) => u.id !== lessonId) })),
      moveLesson: (courseId, lessonId, dir) => patchCourse(courseId, (c) => {
        const units = [...c.units]
        const i = units.findIndex((u) => u.id === lessonId)
        const j = i + dir
        if (i < 0 || j < 0 || j >= units.length) return c
        ;[units[i], units[j]] = [units[j], units[i]]
        return { ...c, units }
      }),

      // Từ vựng
      addWord: (w) => setVocabulary((l) => [...l, { ...w, id: uid('w') }]),
      updateWord: (id, patch) => setVocabulary((l) => l.map((w) => (w.id === id ? { ...w, ...patch } : w))),
      deleteWord: (id) => setVocabulary((l) => l.filter((w) => w.id !== id)),

      // Ngân hàng câu hỏi
      saveQuestion: (quizId, question) => patchQuiz(quizId, (q) => ({
        ...q,
        questions: question.id && q.questions.some((x) => x.id === question.id)
          ? q.questions.map((x) => (x.id === question.id ? question : x))
          : [...q.questions, { ...question, id: uid('q') }],
      })),
      deleteQuestion: (quizId, questionId) => patchQuiz(quizId, (q) => ({ ...q, questions: q.questions.filter((x) => x.id !== questionId) })),
      updateQuiz: (quizId, patch) => patchQuiz(quizId, (q) => ({ ...q, ...patch })),
      addQuiz: (quiz) => { const id = uid('quiz'); setQuizzes((l) => [...l, { questions: [], timeLimit: 0, ...quiz, id }]); return id },

      updateSettings: (patch) => setSettings((s) => ({ ...s, ...patch })),
    }
  }, [students, courses, vocabulary, quizzes, settings, setStudents, setCourses, setVocabulary, setQuizzes, setSettings])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside <DataProvider>')
  return ctx
}
