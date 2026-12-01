import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardList, FileCheck2, ChartNoAxesCombined,
  Settings, LogOut, Bell, Search, Menu, X, GraduationCap, ChevronRight, Clock3, Play,
  Headphones, Mic2, BookText, Trophy, Flame, Target, CheckCircle2, CircleHelp, Volume2,
  ArrowLeft, ArrowRight, Users, LibraryBig, Plus, MoreHorizontal, Eye, Pencil, Trash2,
  ShieldCheck, Mail, LockKeyhole, Sparkles, PanelLeftClose
} from 'lucide-react'
import { courses, vocabulary, quizQuestions, initialStudents } from './data'

const STORAGE = 'english-hub-state-v1'
const readState = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE)) || {} } catch { return {} }
}
const saveState = (patch) => {
  const current = readState()
  localStorage.setItem(STORAGE, JSON.stringify({ ...current, ...patch }))
}
const getUser = () => readState().user || null

function App() {
  const [user, setUser] = useState(getUser)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setMenuOpen(false) }, [location.pathname])
  const logout = () => {
    saveState({ user: null })
    setUser(null)
  }
  const login = (nextUser) => {
    saveState({ user: nextUser })
    setUser(nextUser)
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace /> : <Login onLogin={login} />} />
      <Route path="/admin/*" element={!user ? <Navigate to="/login" replace /> : user.role !== 'admin' ? <Navigate to="/" replace /> : <AdminLayout user={user} onLogout={logout} />} />
      <Route path="/*" element={!user ? <Navigate to="/login" replace /> : user.role === 'admin' ? <Navigate to="/admin" replace /> : <StudentLayout user={user} onLogout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />} />
    </Routes>
  )
}

function Login({ onLogin }) {
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('minhanh@student.demo')
  const [password, setPassword] = useState('123456')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    if (password.length < 6) return setError('Mật khẩu demo cần ít nhất 6 ký tự.')
    const user = role === 'admin'
      ? { name: 'Quản trị viên', email: email || 'admin@englishhub.demo', role: 'admin', grade: 'Administrator' }
      : { name: 'Nguyễn Minh Anh', email: email || 'minhanh@student.demo', role: 'student', grade: 'Grade 10' }
    onLogin(user)
    navigate(role === 'admin' ? '/admin' : '/')
  }

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="brand brand-light"><span className="brand-icon"><GraduationCap size={24}/></span><span>English<span className="brand-accent">Hub</span></span></div>
        <div className="login-art-copy">
          <span className="eyebrow light">YOUR ENGLISH JOURNEY STARTS HERE</span>
          <h1>Learn today.<br/><em>Lead tomorrow.</em></h1>
          <p>Mỗi ngày một chút tiến bộ. Tự tin sử dụng tiếng Anh theo cách của bạn.</p>
          <div className="art-pills"><span><BookOpen size={15}/> Learn</span><span><Target size={15}/> Practise</span><span><Trophy size={15}/> Achieve</span></div>
        </div>
        <div className="floating-note note-one"><Sparkles size={17}/> Keep learning!</div>
        <div className="floating-note note-two"><span className="mini-avatar">A</span><div><b>Daily streak</b><small>3 days in a row 🔥</small></div></div>
        <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
      </div>
      <div className="login-panel">
        <div className="login-box">
          <div className="mobile-brand brand"><span className="brand-icon"><GraduationCap size={22}/></span><span>English<span className="brand-accent">Hub</span></span></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Đăng nhập</h2>
          <p className="muted">Tiếp tục hành trình chinh phục tiếng Anh của bạn.</p>
          <div className="role-tabs">
            <button className={role === 'student' ? 'active' : ''} onClick={() => {setRole('student');setEmail('minhanh@student.demo')}}>Học sinh</button>
            <button className={role === 'admin' ? 'active' : ''} onClick={() => {setRole('admin');setEmail('admin@englishhub.demo')}}>Quản trị viên</button>
          </div>
          <form onSubmit={submit} className="login-form">
            <label>Email</label><div className="input-wrap"><Mail size={18}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="name@example.com"/></div>
            <label>Mật khẩu</label><div className="input-wrap"><LockKeyhole size={18}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Nhập mật khẩu"/></div>
            {error && <div className="form-error">{error}</div>}
            <div className="login-meta"><label className="check-label"><input type="checkbox" defaultChecked/> Ghi nhớ đăng nhập</label><a href="#forgot" onClick={e=>{e.preventDefault();setError('Bản demo chưa tích hợp khôi phục mật khẩu.')}}>Quên mật khẩu?</a></div>
            <button className="btn btn-primary btn-full" type="submit">Đăng nhập <ArrowRight size={17}/></button>
          </form>
          <div className="demo-info"><ShieldCheck size={17}/><div><b>Tài khoản trải nghiệm</b><small>Chọn vai trò bên trên. Mật khẩu demo: <code>123456</code></small></div></div>
          <p className="login-footer">Bằng việc đăng nhập, bạn đồng ý với điều khoản sử dụng của EnglishHub.</p>
        </div>
      </div>
    </div>
  )
}

const studentNav = [
  { label: 'TỔNG QUAN', items: [{to:'/',label:'Dashboard',icon:LayoutDashboard},{to:'/courses',label:'Khóa học của tôi',icon:BookOpen},{to:'/schedule',label:'Lịch học',icon:CalendarDays}] },
  { label: 'HỌC TẬP', items: [{to:'/assignments',label:'Bài tập',icon:ClipboardList},{to:'/examinations',label:'Bài kiểm tra',icon:FileCheck2},{to:'/progress',label:'Kết quả học tập',icon:ChartNoAxesCombined}] },
]
const adminNav = [
  { label: 'QUẢN LÝ', items: [{to:'/admin',label:'Tổng quan',icon:LayoutDashboard},{to:'/admin/students',label:'Học sinh',icon:Users},{to:'/admin/courses',label:'Khóa học',icon:LibraryBig},{to:'/admin/content',label:'Nội dung học',icon:BookOpen}] },
  { label: 'HỆ THỐNG', items: [{to:'/admin/reports',label:'Báo cáo',icon:ChartNoAxesCombined},{to:'/admin/settings',label:'Cài đặt',icon:Settings}] },
]

function Sidebar({ user, admin=false, open, onClose, onLogout }) {
  const location = useLocation()
  const nav = admin ? adminNav : studentNav
  return (
    <>
      {open && <div className="mobile-overlay" onClick={onClose}/>}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand"><div className="brand"><span className="brand-icon"><GraduationCap size={23}/></span><span>English<span className="brand-accent">Hub</span></span></div><button className="icon-btn sidebar-close" onClick={onClose}><X size={19}/></button></div>
        <div className="workspace-label">{admin ? 'ADMIN WORKSPACE' : 'STUDENT PORTAL'}</div>
        <nav className="side-nav">
          {nav.map(group=><div className="nav-group" key={group.label}><div className="nav-heading">{group.label}</div>{group.items.map(item=>{
            const active = item.to === '/' ? location.pathname === '/' : location.pathname === item.to || (item.to !== '/admin' && location.pathname.startsWith(item.to))
            return <Link key={item.to} to={item.to} className={`nav-link ${active?'active':''}`}><item.icon size={19}/><span>{item.label}</span>{active&&<span className="nav-active-dot"/>}</Link>
          })}</div>)}
        </nav>
        {!admin && <div className="sidebar-promo"><div className="promo-icon"><Sparkles size={18}/></div><b>Keep your streak!</b><p>Học 15 phút mỗi ngày để duy trì thói quen.</p><div className="streak-days"><span className="done">M</span><span className="done">T</span><span className="done">W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></div>}
        <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{admin?'AD':'MA'}</div><div className="profile-text"><b>{user.name}</b><small>{admin?'Administrator':user.grade}</small></div><button className="icon-btn" title="Đăng xuất" onClick={onLogout}><LogOut size={17}/></button></div></div>
      </aside>
    </>
  )
}

function Topbar({ user, onMenu }) {
  const [search, setSearch] = useState('')
  return <header className="topbar"><button className="icon-btn mobile-menu" onClick={onMenu}><Menu size={21}/></button><div className="breadcrumb"><span>EnglishHub</span><ChevronRight size={14}/><b>{user.role === 'admin' ? 'Admin Portal' : 'Student Portal'}</b></div><div className="topbar-actions"><div className="top-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm kiếm bài học..."/></div><button className="icon-btn notification-btn"><Bell size={19}/><i/></button><div className="top-avatar">{user.name.split(' ').slice(-2).map(x=>x[0]).join('').toUpperCase()}</div></div></header>
}

function StudentLayout({ user, onLogout, menuOpen, setMenuOpen }) {
  return <div className="app-shell"><Sidebar user={user} open={menuOpen} onClose={()=>setMenuOpen(false)} onLogout={onLogout}/><main className="main-area"><Topbar user={user} onMenu={()=>setMenuOpen(true)}/><div className="page-content"><Routes><Route path="/" element={<Dashboard user={user}/>}/><Route path="/courses" element={<CoursesPage/>}/><Route path="/courses/:id" element={<CourseDetail/>}/><Route path="/lessons/:id" element={<LessonPage/>}/><Route path="/assignments" element={<AssignmentsPage/>}/><Route path="/examinations" element={<QuizPage/>}/><Route path="/progress" element={<ProgressPage/>}/><Route path="/schedule" element={<SchedulePage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></div></main></div>
}

function PageTitle({ eyebrow, title, subtitle, action }) {
  return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle&&<p className="muted">{subtitle}</p>}</div>{action}</div>
}
function ProgressBar({ value, color='blue' }) { return <div className="progress-track"><div className={`progress-fill ${color}`} style={{width:`${value}%`}}/></div> }
function StatCard({ icon:Icon, label, value, note, tone='blue' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>
}

function Dashboard({ user }) {
  const [doneCount] = useState(()=>readState().doneCount || 12)
  return <>
    <div className="welcome-banner"><div className="welcome-copy"><span className="eyebrow light">THỨ HAI, 02 THÁNG 12, 2026</span><h1>Xin chào, {user.name.split(' ').slice(-2).join(' ')}! <span>✦</span></h1><p>Sẵn sàng chinh phục mục tiêu tiếng Anh hôm nay chưa?</p><div className="welcome-actions"><Link to="/courses" className="btn btn-white">Tiếp tục học <ArrowRight size={16}/></Link><span><Flame size={17}/> 3 ngày học liên tiếp</span></div></div><div className="welcome-illustration"><div className="illustration-circle"><GraduationCap size={78}/></div><div className="float-star">✦</div><div className="float-book"><BookOpen size={27}/></div></div></div>
    <div className="section-heading"><div><h2>Tổng quan học tập</h2><p>Theo dõi tiến độ và mục tiêu của bạn.</p></div><span className="period-chip">7 ngày gần nhất⌄</span></div>
    <div className="stats-grid"><StatCard icon={BookOpen} label="Khóa học đang học" value="03" note="+1 khóa học mới" tone="blue"/><StatCard icon={CheckCircle2} label="Bài học hoàn thành" value={String(doneCount).padStart(2,'0')} note="Trên tổng 24 bài học" tone="green"/><StatCard icon={Trophy} label="Điểm trung bình" value="86/100" note="+8 điểm tháng này" tone="orange"/><StatCard icon={Flame} label="Chuỗi ngày học" value="03 ngày" note="Cố gắng duy trì nhé!" tone="purple"/></div>
    <div className="dashboard-grid"><section className="panel courses-panel"><div className="panel-heading"><div><h2>Khóa học của tôi</h2><p>Tiếp tục nơi bạn đã dừng lại.</p></div><Link to="/courses" className="text-link">Xem tất cả <ArrowRight size={15}/></Link></div><div className="course-list">{courses.slice(0,2).map(course=><CourseRow key={course.id} course={course}/>)}</div></section><section className="panel weekly-panel"><div className="panel-heading"><div><h2>Hoạt động học tập</h2><p>Thời gian học trong tuần</p></div><button className="dots-btn"><MoreHorizontal size={19}/></button></div><div className="weekly-total"><strong>4.5h</strong><span className="trend">↑ 12.5%</span><small>so với tuần trước</small></div><div className="bar-chart">{[{d:'T2',h:48},{d:'T3',h:78},{d:'T4',h:55},{d:'T5',h:92},{d:'T6',h:65},{d:'T7',h:35},{d:'CN',h:22}].map((x,i)=><div className="bar-column" key={x.d}><div className="bar-outer"><div className={`bar-inner ${i===3?'highlight':''}`} style={{height:`${x.h}%`}}/></div><small>{x.d}</small></div>)}</div></section></div>
    <div className="dashboard-grid lower-grid"><section className="panel"><div className="panel-heading"><div><h2>Bài học tiếp theo</h2><p>Đề xuất dành cho bạn</p></div><Link to="/courses" className="text-link">Tất cả</Link></div><div className="next-lesson"><div className="lesson-thumb"><Headphones size={27}/></div><div className="lesson-info"><span className="tag tag-blue">LISTENING · GRADE 10</span><b>Learning online</b><small><Clock3 size={13}/> 16 phút · Unit 8</small></div><Link to="/lessons/u8-l5" className="play-button"><Play size={17} fill="currentColor"/></Link></div></section><section className="panel challenge-panel"><div className="challenge-icon"><Target size={23}/></div><div><span className="tag tag-yellow">DAILY CHALLENGE</span><h3>Hoàn thành 10 câu Quiz</h3><p>Thử thách nhỏ để tiến bộ mỗi ngày.</p><Link to="/examinations" className="text-link">Bắt đầu ngay <ArrowRight size={15}/></Link></div></section></div>
  </>
}

function CourseRow({ course }) {
  return <div className="course-row"><div className={`course-cover ${course.color}`}><BookOpen size={27}/><span>{course.grade}</span></div><div className="course-row-info"><div className="course-row-top"><span className="tag tag-blue">{course.subtitle}</span><span className="muted tiny">{course.level}</span></div><b>{course.title}</b><div className="course-progress-label"><small>{course.progress}% hoàn thành</small><small>{course.lessons} bài học</small></div><ProgressBar value={course.progress}/></div><Link to={`/courses/${course.id}`} className="row-arrow"><ChevronRight size={20}/></Link></div>
}

function CoursesPage() {
  const [filter, setFilter] = useState('All')
  const filtered = courses.filter(c=>filter==='All'||c.grade===filter)
  return <><PageTitle eyebrow="MY LEARNING" title="Khóa học của tôi" subtitle="Khám phá và tiếp tục các chương trình học tiếng Anh." action={<button className="btn btn-primary"><Plus size={16}/> Khám phá khóa học</button>}/><div className="filter-row">{['All','Grade 9','Grade 10','Grade 11'].map(f=><button key={f} className={`filter-chip ${filter===f?'selected':''}`} onClick={()=>setFilter(f)}>{f==='All'?'Tất cả':f}</button>)}</div><div className="course-grid">{filtered.map(c=><div className="course-card" key={c.id}><div className={`course-card-art ${c.color}`}><span>{c.grade}</span><BookOpen size={45}/><b>{c.title}</b></div><div className="course-card-body"><span className="tag tag-blue">{c.subtitle}</span><h3>{c.title}</h3><p>{c.description}</p><div className="course-meta"><span><BookOpen size={14}/>{c.lessons} bài học</span><span><Clock3 size={14}/>{c.duration}</span></div><ProgressBar value={c.progress}/><div className="course-card-bottom"><small>{c.progress}% hoàn thành</small><Link to={`/courses/${c.id}`} className="btn btn-outline btn-sm">Vào học <ArrowRight size={14}/></Link></div></div></div>)}</div></>
}

function CourseDetail() {
  const { pathname } = useLocation()
  const id = pathname.split('/').pop()
  const course = courses.find(c=>c.id===id) || courses[0]
  return <><Link to="/courses" className="back-link"><ArrowLeft size={16}/> Quay lại khóa học</Link><div className="course-detail-hero"><div><span className="tag tag-white">{course.subtitle}</span><h1>{course.title}</h1><p>{course.description}</p><div className="detail-meta"><span><BookOpen size={15}/>{course.lessons} bài học</span><span><Clock3 size={15}/>{course.duration}</span><span>{course.level}</span></div></div><div className="detail-hero-icon"><GraduationCap size={74}/></div></div><div className="detail-columns"><section className="panel"><div className="panel-heading"><div><h2>Nội dung khóa học</h2><p>Hoàn thành từng bài để mở khóa hành trình tiếp theo.</p></div><span className="tag tag-green">{course.progress}%</span></div><div className="unit-list">{course.units.map((unit,i)=><div className="unit-row" key={unit.id}><div className={`unit-status ${unit.done?'done':''}`}>{unit.done?<CheckCircle2 size={18}/>:<span>{String(i+1).padStart(2,'0')}</span>}</div><div className="unit-copy"><b>{unit.title}</b><small>{unit.type} · {unit.duration}</small></div><Link to={`/lessons/${unit.id}`} className="unit-open">{unit.done?'Ôn tập':'Học ngay'} <ChevronRight size={15}/></Link></div>)}</div></section><aside className="panel detail-side"><h3>Tiến độ khóa học</h3><div className="big-progress">{course.progress}%</div><ProgressBar value={course.progress}/><p className="muted small">Bạn đã hoàn thành {Math.round(course.lessons*course.progress/100)} trên {course.lessons} bài học.</p><div className="side-divider"/><div className="side-stat"><span>Trình độ</span><b>{course.level}</b></div><div className="side-stat"><span>Khối lớp</span><b>{course.grade}</b></div><div className="side-stat"><span>Chứng nhận</span><b>Chưa đạt</b></div></aside></div></>
}

function LessonPage() {
  const { pathname } = useLocation()
  const id = pathname.split('/').pop()
  const [tab,setTab] = useState('lesson')
  const [saved,setSaved] = useState(false)
  const [recording,setRecording] = useState(false)
  const [completed,setCompleted] = useState(false)
  const title = id.includes('l5') ? 'Listening: Learning online' : id.includes('l6') ? 'Speaking: How do you learn?' : id.includes('l3') ? 'Language: Grammar' : 'Getting started'
  const markComplete = () => { setCompleted(true); saveState({doneCount:(readState().doneCount||12)+1}) }
  return <><Link to="/courses/g10-u8" className="back-link"><ArrowLeft size={16}/> Quay lại nội dung khóa học</Link><PageTitle eyebrow="GRADE 10 · UNIT 8" title={title} subtitle="New Ways to Learn · Global Success"/><div className="lesson-layout"><section className="panel lesson-main"><div className="lesson-tabs"><button className={tab==='lesson'?'active':''} onClick={()=>setTab('lesson')}>Bài học</button><button className={tab==='vocab'?'active':''} onClick={()=>setTab('vocab')}>Từ vựng</button><button className={tab==='practice'?'active':''} onClick={()=>setTab('practice')}>Luyện tập</button></div>{tab==='lesson'?<><div className="lesson-video-placeholder"><div className="video-play"><Play size={28} fill="currentColor"/></div><span>ENGLISH HUB · LEARNING VIDEO</span><small>Video bài giảng sẽ được cập nhật</small></div><h2>{title}</h2><p className="muted">Trong bài học này, bạn sẽ luyện tập các kỹ năng và mở rộng vốn từ liên quan đến phương pháp học tập hiện đại.</p><div className="lesson-note"><b>Learning objectives – Mục tiêu bài học</b><ul><li>Understand key vocabulary about online learning.</li><li>Recognise useful expressions in context.</li><li>Practise using English to talk about learning habits.</li></ul></div><button className={`btn ${completed?'btn-success':'btn-primary'}`} onClick={markComplete}>{completed?<CheckCircle2 size={16}/>:<CheckCircle2 size={16}/>} {completed?'Đã hoàn thành':'Đánh dấu hoàn thành'}</button></>:tab==='vocab'?<><h2>Key vocabulary – Từ vựng trọng tâm</h2>{vocabulary.map(v=><div className="vocab-row" key={v.word}><div><b>{v.word}</b><small>{v.ipa} · {v.type}</small><p>{v.vi}</p><em>{v.example}</em><small>{v.exampleVi}</small></div><button className="icon-btn" onClick={()=>setSaved(!saved)}><Volume2 size={19}/></button></div>)}</>:<><h2>Speaking practice – Luyện nói</h2><p className="muted">Hãy đọc câu hỏi và luyện trả lời bằng tiếng Anh.</p><div className="practice-prompt">How do you usually learn new English words?</div><p>Gợi ý: I usually learn new words by ... because ...</p><button className={`btn ${recording?'btn-danger':'btn-primary'}`} onClick={()=>setRecording(!recording)}><Mic2 size={17}/>{recording?'Dừng ghi âm':'Bắt đầu ghi âm'}</button><p className="muted tiny">Bản MVP hiện mô phỏng trạng thái ghi âm; tích hợp ghi âm thật ở giai đoạn tiếp theo.</p></>}</section><aside className="panel lesson-aside"><h3>Thông tin bài học</h3><div className="side-stat"><span>Thời lượng</span><b>16 phút</b></div><div className="side-stat"><span>Trạng thái</span><b>{completed?'Hoàn thành':'Chưa hoàn thành'}</b></div><div className="side-divider"/><h3>Ghi chú cá nhân</h3><textarea placeholder="Ghi lại những điều bạn muốn nhớ..." rows="5"/><button className="btn btn-outline btn-full" onClick={()=>setSaved(true)}>{saved?'Đã lưu ghi chú':'Lưu ghi chú'}</button></aside></div></>
}

function AssignmentsPage() {
  const items = [{name:'Vocabulary practice – Unit 8',course:'Grade 10 · New Ways to Learn',due:'05/12/2026',status:'Chưa hoàn thành',type:'Vocabulary'},{name:'Grammar worksheet – Present simple',course:'Grade 10 · Grammar',due:'07/12/2026',status:'Đang làm',type:'Grammar'},{name:'Listening task – Online learning',course:'Grade 10 · Listening',due:'10/12/2026',status:'Chưa bắt đầu',type:'Listening'}]
  return <><PageTitle eyebrow="MY LEARNING" title="Bài tập" subtitle="Danh sách bài tập và nhiệm vụ học tập của bạn."/><div className="panel table-panel"><div className="table-toolbar"><b>Danh sách bài tập</b><span className="tag tag-blue">{items.length} nhiệm vụ</span></div><div className="responsive-table"><table><thead><tr><th>Tên bài tập</th><th>Loại</th><th>Hạn nộp</th><th>Trạng thái</th><th></th></tr></thead><tbody>{items.map((x,i)=><tr key={i}><td><b>{x.name}</b><small>{x.course}</small></td><td>{x.type}</td><td>{x.due}</td><td><span className="status-pill pending">{x.status}</span></td><td><Link to="/examinations" className="text-link">Làm bài <ChevronRight size={14}/></Link></td></tr>)}</tbody></table></div></div></>
}

function QuizPage() {
  const [index,setIndex] = useState(0)
  const [answers,setAnswers] = useState({})
  const [submitted,setSubmitted] = useState(false)
  const q = quizQuestions[index]
  const score = quizQuestions.filter((x,i)=>answers[i]===x.answer).length
  const choose = (v) => setAnswers(a=>({...a,[index]:v}))
  const reset = () => {setIndex(0);setAnswers({});setSubmitted(false)}
  return <><PageTitle eyebrow="ASSESSMENT" title="Bài kiểm tra" subtitle="Kiểm tra kiến thức và củng cố những gì bạn đã học."/><div className="quiz-layout"><section className="panel quiz-panel"><div className="quiz-top"><span className="tag tag-blue">GRADE 10 · GRAMMAR</span><span className="muted tiny">Câu {Math.min(index+1,quizQuestions.length)} / {quizQuestions.length}</span></div><ProgressBar value={submitted?100:(index+1)/quizQuestions.length*100}/>{!submitted?<><h2>{q.question}</h2><p className="muted">Chọn một đáp án đúng nhất.</p><div className="answer-list">{q.options.map((o,i)=><button key={o} onClick={()=>choose(i)} className={`answer-option ${answers[index]===i?'chosen':''}`}><span className="answer-letter">{String.fromCharCode(65+i)}</span>{o}{answers[index]===i&&<CheckCircle2 size={18}/>}</button>)}</div><div className="quiz-footer"><button className="btn btn-outline" disabled={index===0} onClick={()=>setIndex(i=>i-1)}><ArrowLeft size={15}/> Câu trước</button>{index<quizQuestions.length-1?<button className="btn btn-primary" disabled={answers[index]===undefined} onClick={()=>setIndex(i=>i+1)}>Câu tiếp theo <ArrowRight size={15}/></button>:<button className="btn btn-primary" disabled={answers[index]===undefined} onClick={()=>setSubmitted(true)}>Nộp bài <CheckCircle2 size={16}/></button>}</div></>:<div className="quiz-result"><div className="result-medal"><Trophy size={36}/></div><span className="eyebrow">QUIZ COMPLETED</span><h2>{score}/{quizQuestions.length} câu đúng</h2><p>Bạn đạt {Math.round(score/quizQuestions.length*100)} điểm. Hãy xem lại phần giải thích để tiến bộ hơn nhé!</p>{quizQuestions.map((x,i)=><div className="answer-review" key={i}><b>{i+1}. {x.question}</b><span className={answers[i]===x.answer?'correct':'incorrect'}>{answers[i]===x.answer?'Đúng':'Chưa chính xác'} · Đáp án: {x.options[x.answer]}</span><small>{x.explanation}</small></div>)}<button className="btn btn-primary" onClick={reset}>Làm lại bài kiểm tra</button></div>}</section><aside className="panel quiz-aside"><CircleHelp size={25}/><h3>Hướng dẫn làm bài</h3><p>Đọc kỹ câu hỏi, chọn một đáp án. Bạn có thể quay lại câu trước khi nộp bài.</p><div className="side-divider"/><div className="side-stat"><span>Số câu hỏi</span><b>{quizQuestions.length}</b></div><div className="side-stat"><span>Thời gian</span><b>Không giới hạn</b></div><div className="side-stat"><span>Điểm tối đa</span><b>100</b></div></aside></div></>
}

function ProgressPage() {
  const [done] = useState(()=>readState().doneCount||12)
  return <><PageTitle eyebrow="MY REPORTS" title="Kết quả học tập" subtitle="Theo dõi quá trình và kết quả học tiếng Anh của bạn."/><div className="stats-grid"><StatCard icon={CheckCircle2} label="Bài học hoàn thành" value={done} note="Tổng các khóa học" tone="green"/><StatCard icon={Trophy} label="Điểm trung bình" value="86/100" note="Tất cả bài kiểm tra" tone="orange"/><StatCard icon={Clock3} label="Thời gian học" value="4.5 giờ" note="Trong tuần này" tone="blue"/><StatCard icon={Target} label="Mục tiêu tuần" value="75%" note="Đạt 3/4 mục tiêu" tone="purple"/></div><div className="panel report-panel"><div className="panel-heading"><div><h2>Tiến độ theo khóa học</h2><p>Tỷ lệ hoàn thành nội dung học tập.</p></div></div>{courses.map(c=><div className="report-course" key={c.id}><div><b>{c.title}</b><small>{c.grade} · {c.subtitle}</small></div><strong>{c.progress}%</strong><div className="report-progress"><ProgressBar value={c.progress}/></div></div>)}</div></>
}

function SchedulePage() {
  return <><PageTitle eyebrow="MY SCHEDULE" title="Lịch học" subtitle="Lập kế hoạch học tập đều đặn mỗi tuần."/><div className="panel schedule-panel"><div className="panel-heading"><div><h2>Lịch học gợi ý</h2><p>Bạn có thể điều chỉnh theo thời gian cá nhân.</p></div><span className="tag tag-green">Tuần này</span></div>{[{day:'Thứ Hai',time:'19:00 – 19:30',name:'Vocabulary · Unit 8',icon:BookOpen},{day:'Thứ Tư',time:'19:00 – 19:30',name:'Grammar practice',icon:BookText},{day:'Thứ Sáu',time:'19:30 – 20:00',name:'Listening practice',icon:Headphones},{day:'Chủ Nhật',time:'09:00 – 09:30',name:'Weekly Quiz',icon:ClipboardList}].map(x=><div className="schedule-row" key={x.day}><div className="schedule-date">{x.day}</div><div className="schedule-icon"><x.icon size={19}/></div><div className="schedule-copy"><b>{x.name}</b><small>{x.time}</small></div><span className="status-pill pending">Đã lên lịch</span></div>)}</div></>
}

function AdminLayout({ user, onLogout }) {
  const [open,setOpen] = useState(false)
  return <div className="app-shell admin-shell"><Sidebar user={user} admin open={open} onClose={()=>setOpen(false)} onLogout={onLogout}/><main className="main-area"><Topbar user={user} onMenu={()=>setOpen(true)}/><div className="page-content"><Routes><Route path="/admin" element={<AdminDashboard/>}/><Route path="/admin/students" element={<AdminStudents/>}/><Route path="/admin/courses" element={<AdminCourses/>}/><Route path="/admin/content" element={<AdminContent/>}/><Route path="/admin/reports" element={<AdminReports/>}/><Route path="/admin/settings" element={<AdminSettings/>}/><Route path="*" element={<Navigate to="/admin" replace/>}/></Routes></div></main></div>
}

function AdminDashboard() {
  const [students] = useState(()=>readState().students||initialStudents)
  return <><PageTitle eyebrow="ADMINISTRATION" title="Tổng quan hệ thống" subtitle="Theo dõi tình hình học tập và vận hành EnglishHub." action={<button className="btn btn-primary"><Plus size={16}/> Tạo khóa học</button>}/><div className="stats-grid"><StatCard icon={Users} label="Tổng học sinh" value={students.length} note="+12% so với tháng trước" tone="blue"/><StatCard icon={BookOpen} label="Khóa học" value="08" note="03 đang mở đăng ký" tone="green"/><StatCard icon={FileCheck2} label="Bài kiểm tra" value="24" note="Trong hệ thống" tone="orange"/><StatCard icon={ChartNoAxesCombined} label="Tỷ lệ hoàn thành" value="76%" note="+5% tháng này" tone="purple"/></div><div className="dashboard-grid admin-dash-grid"><section className="panel"><div className="panel-heading"><div><h2>Học sinh mới</h2><p>Danh sách tài khoản học sinh gần đây.</p></div><Link to="/admin/students" className="text-link">Quản lý học sinh <ArrowRight size={14}/></Link></div><StudentTable students={students.slice(0,4)}/></section><section className="panel"><div className="panel-heading"><div><h2>Phân bố học tập</h2><p>Theo khối lớp</p></div></div><div className="grade-stat"><div><span>Grade 9</span><b>32%</b></div><ProgressBar value={32}/></div><div className="grade-stat"><div><span>Grade 10</span><b>38%</b></div><ProgressBar value={38} color="green"/></div><div className="grade-stat"><div><span>Grade 11</span><b>20%</b></div><ProgressBar value={20} color="purple"/></div><div className="grade-stat"><div><span>Grade 12</span><b>10%</b></div><ProgressBar value={10} color="orange"/></div></section></div></>
}

function StudentTable({ students }) {
  return <div className="responsive-table"><table><thead><tr><th>Học sinh</th><th>Khối lớp</th><th>Tiến độ</th><th>Trạng thái</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td><div className="table-person"><span className="avatar">{s.name.split(' ').slice(-2).map(x=>x[0]).join('')}</span><div><b>{s.name}</b><small>{s.email}</small></div></div></td><td>{s.grade}</td><td><div className="table-progress"><ProgressBar value={s.progress}/><small>{s.progress}%</small></div></td><td><span className={`status-pill ${s.status==='Active'?'active-status':'pending'}`}>{s.status==='Active'?'Hoạt động':'Chờ kích hoạt'}</span></td></tr>)}</tbody></table></div>
}

function AdminStudents() {
  const [students,setStudents] = useState(()=>readState().students||initialStudents)
  const [query,setQuery] = useState('')
  const [showForm,setShowForm] = useState(false)
  const [name,setName] = useState('')
  const [email,setEmail] = useState('')
  const [grade,setGrade] = useState('Grade 10')
  const filtered = students.filter(s=>(s.name+' '+s.email).toLowerCase().includes(query.toLowerCase()))
  const add = (e) => {e.preventDefault();const next=[...students,{id:Date.now(),name,email,grade,status:'Pending',progress:0,score:0}];setStudents(next);saveState({students:next});setName('');setEmail('');setShowForm(false)}
  return <><PageTitle eyebrow="USER MANAGEMENT" title="Quản lý học sinh" subtitle="Tạo và theo dõi tài khoản học sinh." action={<button className="btn btn-primary" onClick={()=>setShowForm(!showForm)}><Plus size={16}/> Thêm học sinh</button>}/>{showForm&&<form className="panel add-student-form" onSubmit={add}><h3>Tạo tài khoản học sinh</h3><div className="form-grid"><label>Họ và tên<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Nguyễn Văn A"/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="student@example.com"/></label><label>Khối lớp<select value={grade} onChange={e=>setGrade(e.target.value)}><option>Grade 6</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option></select></label></div><div className="form-actions"><button type="button" className="btn btn-outline" onClick={()=>setShowForm(false)}>Hủy</button><button className="btn btn-primary">Lưu học sinh</button></div></form>}<div className="panel table-panel"><div className="table-toolbar"><div className="top-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm tên hoặc email..."/></div><span className="tag tag-blue">{filtered.length} học sinh</span></div><StudentTable students={filtered}/></div></>
}

function AdminCourses() {
  const [list,setList] = useState(courses)
  const [show,setShow] = useState(false)
  const [title,setTitle] = useState('')
  const [grade,setGrade] = useState('Grade 10')
  const add = (e)=>{e.preventDefault();setList(l=>[...l,{id:'new-'+Date.now(),title,grade,subtitle:'New course',level:'A2',progress:0,lessons:0,duration:'Chưa cập nhật',color:'blue',description:'Khóa học mới được tạo.',units:[]}]);setTitle('');setShow(false)}
  return <><PageTitle eyebrow="COURSE MANAGEMENT" title="Quản lý khóa học" subtitle="Tạo và quản lý chương trình học tiếng Anh." action={<button className="btn btn-primary" onClick={()=>setShow(!show)}><Plus size={16}/> Tạo khóa học</button>}/>{show&&<form className="panel add-student-form" onSubmit={add}><h3>Thông tin khóa học</h3><div className="form-grid"><label>Tên khóa học<input value={title} onChange={e=>setTitle(e.target.value)} required placeholder="Ví dụ: English for Grade 10"/></label><label>Khối lớp<select value={grade} onChange={e=>setGrade(e.target.value)}>{[6,7,8,9,10,11,12].map(n=><option key={n}>Grade {n}</option>)}</select></label></div><div className="form-actions"><button type="button" className="btn btn-outline" onClick={()=>setShow(false)}>Hủy</button><button className="btn btn-primary">Tạo khóa học</button></div></form>}<div className="admin-course-list">{list.map(c=><div className="panel admin-course-row" key={c.id}><div className={`course-cover ${c.color}`}><BookOpen size={25}/></div><div className="admin-course-copy"><b>{c.title}</b><small>{c.grade} · {c.subtitle} · {c.lessons} bài học</small></div><span className="status-pill active-status">Đang hoạt động</span><button className="icon-btn" title="Xem khóa học"><Eye size={18}/></button></div>)}</div></>
}

function AdminContent() {
  return <><PageTitle eyebrow="CONTENT MANAGEMENT" title="Nội dung học tập" subtitle="Quản lý học liệu, bài giảng và ngân hàng câu hỏi."/><div className="admin-module-grid">{[{i:BookText,t:'Vocabulary',d:'Từ vựng theo chủ đề và khối lớp',n:'120 từ'},{i:BookOpen,t:'Grammar',d:'Chuyên đề và bài giảng ngữ pháp',n:'18 bài'},{i:Headphones,t:'Listening',d:'Audio và bài tập nghe hiểu',n:'24 bài'},{i:Mic2,t:'Speaking',d:'Chủ đề giao tiếp và hội thoại mẫu',n:'16 chủ đề'},{i:ClipboardList,t:'Quiz bank',d:'Ngân hàng câu hỏi trắc nghiệm',n:'250 câu'}].map(x=><div className="panel module-admin-card" key={x.t}><div className="stat-icon blue"><x.i size={21}/></div><div><h3>{x.t}</h3><p>{x.d}</p><span className="tag tag-blue">{x.n}</span></div><button className="btn btn-outline btn-sm">Quản lý <ArrowRight size={14}/></button></div>)}</div><div className="info-banner"><ShieldCheck size={20}/><div><b>Quản lý nội dung trong MVP</b><p>Các module hiện hiển thị cấu trúc quản trị mẫu. CRUD học liệu, upload file và phân quyền chi tiết sẽ được kết nối với backend ở giai đoạn tiếp theo.</p></div></div></>
}

function AdminReports() {
  return <><PageTitle eyebrow="ANALYTICS" title="Báo cáo hệ thống" subtitle="Tổng hợp dữ liệu học tập mẫu của nền tảng."/><div className="stats-grid"><StatCard icon={Users} label="Học sinh hoạt động" value="94%" note="Trong 30 ngày" tone="green"/><StatCard icon={Clock3} label="Thời gian học TB" value="3.8h" note="Mỗi học sinh / tuần" tone="blue"/><StatCard icon={Trophy} label="Điểm trung bình" value="82/100" note="Toàn hệ thống" tone="orange"/><StatCard icon={CheckCircle2} label="Hoàn thành khóa học" value="76%" note="Tỷ lệ trung bình" tone="purple"/></div><div className="panel report-panel"><div className="panel-heading"><div><h2>Hiệu quả theo khối lớp</h2><p>Dữ liệu minh họa cho bản MVP.</p></div></div>{[{g:'Grade 9',v:72},{g:'Grade 10',v:84},{g:'Grade 11',v:68},{g:'Grade 12',v:91}].map(x=><div className="grade-stat" key={x.g}><div><span>{x.g}</span><b>{x.v}%</b></div><ProgressBar value={x.v}/></div>)}</div></>
}

function AdminSettings() {
  const [name,setName] = useState('EnglishHub')
  const [language,setLanguage] = useState('vi')
  const [saved,setSaved] = useState(false)
  return <><PageTitle eyebrow="SYSTEM SETTINGS" title="Cài đặt" subtitle="Thiết lập thông tin cơ bản cho nền tảng."/><div className="panel settings-panel"><h2>Thông tin nền tảng</h2><label>Tên website<input value={name} onChange={e=>{setName(e.target.value);setSaved(false)}}/></label><label>Ngôn ngữ mặc định<select value={language} onChange={e=>{setLanguage(e.target.value);setSaved(false)}}><option value="vi">Tiếng Việt</option><option value="en">English</option></select></label><button className="btn btn-primary" onClick={()=>setSaved(true)}>Lưu cài đặt</button>{saved&&<span className="saved-note"><CheckCircle2 size={16}/> Đã lưu thiết lập trong phiên demo.</span>}</div><div className="info-banner"><LockKeyhole size={20}/><div><b>Bảo mật tài khoản</b><p>Phiên bản demo chưa có xác thực máy chủ. Không sử dụng dữ liệu học sinh thật hoặc mật khẩu thật trong bản này.</p></div></div></>
}

export default App
