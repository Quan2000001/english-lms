import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Download, Pencil, Plus, Search, Trash2, UserCheck, UserX, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { EmptyState, Field, PageTitle, Pagination, ProgressBar } from '../../components/ui'
import { ConfirmDialog, Modal } from '../../components/Modal'
import { GRADES } from '../../data/courses'
import { STUDENT_STATUSES } from '../../data/people'
import { downloadCSV, initials, isEmail, shortDate } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'

const STATUS_CLASS = { Active: 'active-status', Pending: 'pending', Suspended: 'danger' }
const PAGE_SIZE = 8

export function StudentTable({ students, onEdit, onDelete, onToggle, sort, onSort }) {
  const SortHead = ({ field, children }) => (
    <th>
      {onSort ? <button className="th-sort" onClick={() => onSort(field)}>{children}{sort?.field === field && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button> : children}
    </th>
  )
  const actions = Boolean(onEdit)
  return (
    <div className="responsive-table">
      <table>
        <thead>
          <tr>
            <SortHead field="name">Học sinh</SortHead><SortHead field="grade">Khối lớp</SortHead><SortHead field="progress">Tiến độ</SortHead>
            {actions && <SortHead field="score">Điểm TB</SortHead>}{actions && <SortHead field="joinedAt">Ngày tạo</SortHead>}
            <th>Trạng thái</th>{actions && <th className="th-actions">Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td><div className="table-person"><span className="avatar">{initials(s.name)}</span><div><b>{s.name}</b><small>{s.email}</small></div></div></td>
              <td>{s.grade}</td>
              <td><div className="table-progress"><ProgressBar value={s.progress} /><small>{s.progress}%</small></div></td>
              {actions && <td>{s.score || '—'}</td>}
              {actions && <td>{s.joinedAt ? shortDate(s.joinedAt) : '—'}</td>}
              <td><span className={`status-pill ${STATUS_CLASS[s.status]}`}>{STUDENT_STATUSES[s.status]}</span></td>
              {actions && (
                <td className="row-actions">
                  <button className="icon-btn sm" title={s.status === 'Active' ? 'Tạm khóa' : 'Kích hoạt'} onClick={() => onToggle(s)}>{s.status === 'Active' ? <UserX size={15} /> : <UserCheck size={15} />}</button>
                  <button className="icon-btn sm" title="Sửa" onClick={() => onEdit(s)}><Pencil size={15} /></button>
                  <button className="icon-btn sm danger" title="Xóa" onClick={() => onDelete(s)}><Trash2 size={15} /></button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const emptyForm = { name: '', email: '', grade: 'Grade 10', status: 'Active' }

export default function AdminStudents() {
  useDocumentTitle('Quản lý học sinh')
  const { students, addStudent, updateStudent, deleteStudent } = useData()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [grade, setGrade] = useState('all')
  const [status, setStatus] = useState(params.get('status') || 'all')
  const [sort, setSort] = useState({ field: 'joinedAt', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(null)

  // Khi đến từ ô tìm kiếm toàn cục (?q=...)
  useEffect(() => { if (params.get('q')) setQuery(params.get('q')) }, [params])
  useEffect(() => { setPage(1) }, [query, grade, status])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = students.filter((s) =>
      (!q || `${s.name} ${s.email}`.toLowerCase().includes(q)) &&
      (grade === 'all' || s.grade === grade) &&
      (status === 'all' || s.status === status))
    const dir = sort.dir === 'asc' ? 1 : -1
    return list.sort((a, b) => {
      const x = a[sort.field] ?? ''
      const y = b[sort.field] ?? ''
      if (sort.field === 'grade') return (parseInt(x.slice(6)) - parseInt(y.slice(6))) * dir
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'vi')) * dir
    })
  }, [students, query, grade, status, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const counts = Object.fromEntries(Object.keys(STUDENT_STATUSES).map((k) => [k, students.filter((s) => s.status === k).length]))

  const onSort = (field) => setSort((s) => ({ field, dir: s.field === field && s.dir === 'asc' ? 'desc' : 'asc' }))
  const openForm = (s) => { setErrors({}); setForm(s ? { ...s } : { ...emptyForm }) }

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().split(/\s+/).length < 2) errs.name = 'Vui lòng nhập đầy đủ họ và tên.'
    if (!isEmail(form.email)) errs.email = 'Email không hợp lệ.'
    else if (students.some((s) => s.id !== form.id && s.email.toLowerCase() === form.email.trim().toLowerCase())) errs.email = 'Email này đã được sử dụng.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const payload = { name: form.name.trim(), email: form.email.trim().toLowerCase(), grade: form.grade, status: form.status }
    if (form.id) { updateStudent(form.id, payload); toast(`Đã cập nhật ${payload.name}`) } else { addStudent(payload); toast(`Đã tạo tài khoản cho ${payload.name}`) }
    setForm(null)
  }

  const toggle = (s) => {
    const next = s.status === 'Active' ? 'Suspended' : 'Active'
    updateStudent(s.id, { status: next })
    toast(next === 'Active' ? `Đã kích hoạt ${s.name}` : `Đã tạm khóa ${s.name}`, next === 'Active' ? 'success' : 'info')
  }

  const exportCSV = () => {
    downloadCSV(`hoc-sinh-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Họ tên', 'Email', 'Khối lớp', 'Trạng thái', 'Tiến độ (%)', 'Điểm TB', 'Ngày tạo'],
      ...filtered.map((s) => [s.name, s.email, s.grade, STUDENT_STATUSES[s.status], s.progress, s.score, s.joinedAt ? shortDate(s.joinedAt) : '']),
    ])
    toast(`Đã xuất ${filtered.length} học sinh ra file CSV`)
  }

  const clearFilters = () => { setQuery(''); setGrade('all'); setStatus('all'); setParams({}) }

  return (
    <>
      <PageTitle eyebrow="USER MANAGEMENT" title="Quản lý học sinh" subtitle="Tạo, kích hoạt và theo dõi tài khoản học sinh."
        action={<>
          <button className="btn btn-outline" onClick={exportCSV}><Download size={16} /> Xuất CSV</button>
          <button className="btn btn-primary" onClick={() => openForm(null)}><Plus size={16} /> Thêm học sinh</button>
        </>} />

      <div className="status-tabs">
        <button className={status === 'all' ? 'active' : ''} onClick={() => setStatus('all')}>Tất cả <span>{students.length}</span></button>
        {Object.entries(STUDENT_STATUSES).map(([k, label]) => <button key={k} className={status === k ? 'active' : ''} onClick={() => setStatus(k)}>{label} <span>{counts[k]}</span></button>)}
      </div>

      <div className="panel table-panel">
        <div className="table-toolbar wrap">
          <div className="top-search inline"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên hoặc email..." aria-label="Tìm học sinh" /></div>
          <div className="toolbar-right">
            <select className="select" value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Lọc khối lớp">
              <option value="all">Mọi khối lớp</option>{GRADES.map((g) => <option key={g}>{g}</option>)}
            </select>
            <span className="tag tag-blue">{filtered.length} học sinh</span>
          </div>
        </div>
        {filtered.length === 0
          ? <EmptyState icon={Users} title="Không tìm thấy học sinh" message="Thử thay đổi từ khóa hoặc bộ lọc." action={<button className="btn btn-outline btn-sm" onClick={clearFilters}>Xóa bộ lọc</button>} />
          : <StudentTable students={pageItems} onEdit={openForm} onDelete={setDeleting} onToggle={toggle} sort={sort} onSort={onSort} />}
        <div className="table-footer">
          <small className="muted">Hiển thị {filtered.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, filtered.length)} / {filtered.length}</small>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </div>
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Sửa thông tin học sinh' : 'Tạo tài khoản học sinh'}
        subtitle={form?.id ? form.email : 'Học sinh đăng nhập bằng email này với mật khẩu demo 123456.'}
        footer={<><button className="btn btn-outline" onClick={() => setForm(null)}>Hủy</button><button className="btn btn-primary" form="student-form">{form?.id ? 'Lưu thay đổi' : 'Tạo học sinh'}</button></>}>
        {form && (
          <form id="student-form" className="form-grid" onSubmit={save} noValidate>
            <Field label="Họ và tên" error={errors.name} full><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn A" /></Field>
            <Field label="Email" error={errors.email} full><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" /></Field>
            <Field label="Khối lớp"><select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></Field>
            <Field label="Trạng thái"><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{Object.entries(STUDENT_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} confirmLabel="Xóa học sinh"
        onConfirm={() => { deleteStudent(deleting.id); toast(`Đã xóa ${deleting.name}`, 'info') }}
        title="Xóa học sinh?" message={`Tài khoản “${deleting?.name}” (${deleting?.email}) sẽ bị xóa vĩnh viễn và không thể đăng nhập.`} />
    </>
  )
}
