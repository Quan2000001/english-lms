import { lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { ProgressProvider } from './context/ProgressContext'
import { AdminShell, StudentShell } from './components/layout/AppLayout'
import Login from './pages/auth/Login'
import NotFound from './pages/NotFound'

// Mỗi trang được tách chunk riêng để giảm dung lượng tải lần đầu.
const Dashboard = lazy(() => import('./pages/student/Dashboard'))
const CoursesPage = lazy(() => import('./pages/student/Courses'))
const CourseDetail = lazy(() => import('./pages/student/CourseDetail'))
const LessonPage = lazy(() => import('./pages/student/Lesson'))
const AssignmentsPage = lazy(() => import('./pages/student/Assignments'))
const ExamsPage = lazy(() => import('./pages/student/Exams'))
const QuizPlayer = lazy(() => import('./pages/student/QuizPlayer'))
const ProgressPage = lazy(() => import('./pages/student/Progress'))
const SchedulePage = lazy(() => import('./pages/student/Schedule'))
const ProfilePage = lazy(() => import('./pages/student/Profile'))

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const AdminStudents = lazy(() => import('./pages/admin/Students'))
const AdminCourses = lazy(() => import('./pages/admin/Courses'))
const AdminCourseEditor = lazy(() => import('./pages/admin/CourseEditor'))
const AdminContent = lazy(() => import('./pages/admin/Content'))
const AdminReports = lazy(() => import('./pages/admin/Reports'))
const AdminSettings = lazy(() => import('./pages/admin/Settings'))

export const homeOf = (user) => (user?.role === 'admin' ? '/admin' : '/')

function RequireRole({ role, children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (user.role !== role) return <Navigate to={homeOf(user)} replace />
  return children
}

function StudentArea() {
  const { user } = useAuth()
  // key theo email: đổi tài khoản sẽ nạp lại tiến độ của đúng học sinh đó.
  return (
    <RequireRole role="student">
      {user && <ProgressProvider key={user.email} user={user}><StudentShell /></ProgressProvider>}
    </RequireRole>
  )
}

export default function App() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeOf(user)} replace /> : <Login />} />

      <Route path="/admin" element={<RequireRole role="admin"><AdminShell /></RequireRole>}>
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="courses/:id" element={<AdminCourseEditor />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="*" element={<NotFound home="/admin" />} />
      </Route>

      <Route path="/" element={<StudentArea />}>
        <Route index element={<Dashboard />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="lessons/:id" element={<LessonPage />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="examinations" element={<ExamsPage />} />
        <Route path="examinations/:quizId" element={<QuizPlayer />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFound home="/" />} />
      </Route>
    </Routes>
  )
}
