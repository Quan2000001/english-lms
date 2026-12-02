import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { readKey, writeKey } from '../lib/storage'
import { ADMIN_ACCOUNT, DEMO_PASSWORD } from '../data/people'
import { useData } from './DataContext'

/**
 * Đăng nhập mô phỏng phía trình duyệt.
 * - "Ghi nhớ đăng nhập" → LocalStorage, ngược lại → SessionStorage (mất khi đóng tab).
 * - Học sinh phải tồn tại trong danh sách do Admin quản lý và ở trạng thái Active.
 * CẢNH BÁO: không dùng cơ chế này cho production — cần xác thực phía server.
 */
const AuthContext = createContext(null)

const readSession = () => readKey('session', null) || readKey('session', null, sessionStorage)

export function AuthProvider({ children }) {
  const { students } = useData()
  const [session, setSession] = useState(readSession)

  // Đồng bộ thông tin mới nhất của học sinh (tên, khối lớp) từ danh sách quản trị.
  const user = useMemo(() => {
    if (!session) return null
    if (session.role === 'admin') return session
    const record = students.find((s) => s.email === session.email)
    return record ? { ...session, name: record.name, grade: record.grade, id: record.id } : session
  }, [session, students])

  const login = useCallback(({ role, email, password, remember }) => {
    const normalized = email.trim().toLowerCase()
    if (password !== DEMO_PASSWORD) return { ok: false, error: 'Mật khẩu không đúng. Mật khẩu demo là 123456.' }
    let next
    if (role === 'admin') {
      if (normalized !== ADMIN_ACCOUNT.email) return { ok: false, error: 'Không tìm thấy tài khoản quản trị với email này.' }
      next = ADMIN_ACCOUNT
    } else {
      const student = students.find((s) => s.email.toLowerCase() === normalized)
      if (!student) return { ok: false, error: 'Email chưa được đăng ký. Hãy liên hệ quản trị viên để được cấp tài khoản.' }
      if (student.status === 'Pending') return { ok: false, error: 'Tài khoản đang chờ kích hoạt. Vui lòng liên hệ quản trị viên.' }
      if (student.status === 'Suspended') return { ok: false, error: 'Tài khoản đã bị tạm khóa.' }
      next = { name: student.name, email: student.email, role: 'student', grade: student.grade }
    }
    writeKey('session', null)
    writeKey('session', null, sessionStorage)
    writeKey('session', next, remember ? localStorage : sessionStorage)
    setSession(next)
    return { ok: true, user: next }
  }, [students])

  const logout = useCallback(() => {
    writeKey('session', null)
    writeKey('session', null, sessionStorage)
    setSession(null)
  }, [])

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
