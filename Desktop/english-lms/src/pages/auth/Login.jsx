import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, ShieldCheck, Sparkles, Target, Trophy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_ACCOUNT, DEMO_PASSWORD, DEMO_STUDENT_EMAIL } from '../../data/people'
import { isEmail } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const DEFAULT_EMAIL = { student: DEMO_STUDENT_EMAIL, admin: ADMIN_ACCOUNT.email }

export default function Login() {
  useDocumentTitle('Đăng nhập')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState(DEFAULT_EMAIL.student)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const switchRole = (next) => { setRole(next); setEmail(DEFAULT_EMAIL[next]); setError('') }

  const submit = (e) => {
    e.preventDefault()
    if (!isEmail(email)) return setError('Email không hợp lệ.')
    if (password.length < 6) return setError('Mật khẩu cần ít nhất 6 ký tự.')
    setLoading(true)
    setError('')
    // Mô phỏng độ trễ mạng để thấy trạng thái loading.
    setTimeout(() => {
      const result = login({ role, email, password, remember })
      setLoading(false)
      if (!result.ok) return setError(result.error)
      const from = location.state?.from
      const home = result.user.role === 'admin' ? '/admin' : '/'
      const allowed = from && (result.user.role === 'admin' ? from.startsWith('/admin') : !from.startsWith('/admin'))
      navigate(allowed ? from : home, { replace: true })
    }, 450)
  }

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="brand brand-light"><span className="brand-icon"><GraduationCap size={24} /></span><span>English<span className="brand-accent">Hub</span></span></div>
        <div className="login-art-copy">
          <span className="eyebrow light">YOUR ENGLISH JOURNEY STARTS HERE</span>
          <h1>Learn today.<br /><em>Lead tomorrow.</em></h1>
          <p>Mỗi ngày một chút tiến bộ. Tự tin sử dụng tiếng Anh theo cách của bạn.</p>
          <div className="art-pills"><span><BookOpen size={15} /> Learn</span><span><Target size={15} /> Practise</span><span><Trophy size={15} /> Achieve</span></div>
        </div>
        <div className="floating-note note-one"><Sparkles size={17} /> Keep learning!</div>
        <div className="floating-note note-two"><span className="mini-avatar">A</span><div><b>Daily streak</b><small>Học mỗi ngày 🔥</small></div></div>
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
      </div>
      <div className="login-panel">
        <div className="login-box">
          <div className="mobile-brand brand"><span className="brand-icon"><GraduationCap size={22} /></span><span>English<span className="brand-accent">Hub</span></span></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Đăng nhập</h2>
          <p className="muted">Tiếp tục hành trình chinh phục tiếng Anh của bạn.</p>
          <div className="role-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={role === 'student'} className={role === 'student' ? 'active' : ''} onClick={() => switchRole('student')}>Học sinh</button>
            <button type="button" role="tab" aria-selected={role === 'admin'} className={role === 'admin' ? 'active' : ''} onClick={() => switchRole('admin')}>Quản trị viên</button>
          </div>
          <form onSubmit={submit} className="login-form" noValidate>
            <label htmlFor="login-email">Email</label>
            <div className="input-wrap"><Mail size={18} /><input id="login-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></div>
            <label htmlFor="login-password">Mật khẩu</label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nhập mật khẩu" />
              <button type="button" className="input-icon-btn" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="login-meta">
              <label className="check-label"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Ghi nhớ đăng nhập</label>
              <a href="#forgot" onClick={(e) => { e.preventDefault(); setError('Bản demo chưa tích hợp khôi phục mật khẩu. Vui lòng liên hệ quản trị viên.') }}>Quên mật khẩu?</a>
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? <><span className="spinner light" /> Đang đăng nhập...</> : <>Đăng nhập <ArrowRight size={17} /></>}
            </button>
          </form>
          <div className="demo-info">
            <ShieldCheck size={17} />
            <div>
              <b>Tài khoản trải nghiệm</b>
              <small>Học sinh: <code>{DEMO_STUDENT_EMAIL}</code> · Admin: <code>{ADMIN_ACCOUNT.email}</code> · Mật khẩu: <code>{DEMO_PASSWORD}</code></small>
              <small>Học sinh do Admin tạo cũng đăng nhập được sau khi được kích hoạt.</small>
            </div>
          </div>
          <p className="login-footer">Bằng việc đăng nhập, bạn đồng ý với điều khoản sử dụng của EnglishHub.</p>
        </div>
      </div>
    </div>
  )
}
