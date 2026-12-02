import { useState } from 'react'
import { CheckCircle2, LockKeyhole, RotateCcw, Save } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { Field, PageTitle } from '../../components/ui'
import { ConfirmDialog } from '../../components/Modal'
import { clearAppStorage } from '../../lib/storage'
import { useDocumentTitle } from '../../lib/hooks'

export default function AdminSettings() {
  useDocumentTitle('Cài đặt')
  const { settings, updateSettings } = useData()
  const toast = useToast()
  const [form, setForm] = useState(settings)
  const [error, setError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const dirty = JSON.stringify(form) !== JSON.stringify(settings)

  const save = (e) => {
    e.preventDefault()
    const pass = Number(form.passMark)
    if (!form.siteName.trim()) return setError('Tên website không được để trống.')
    if (!(pass >= 1 && pass <= 100)) return setError('Điểm đạt phải từ 1 đến 100.')
    setError('')
    updateSettings({ ...form, siteName: form.siteName.trim(), passMark: pass, defaultDailyGoal: Number(form.defaultDailyGoal) })
    toast('Đã lưu cài đặt hệ thống')
  }

  return (
    <>
      <PageTitle eyebrow="SYSTEM SETTINGS" title="Cài đặt" subtitle="Thiết lập thông tin cơ bản và quy tắc học tập cho nền tảng." />
      <form className="panel settings-panel" onSubmit={save}>
        <h2>Thông tin nền tảng</h2>
        <Field label="Tên website"><input value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} /></Field>
        <Field label="Ngôn ngữ mặc định">
          <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}><option value="vi">Tiếng Việt</option><option value="en">English</option></select>
        </Field>
        <h2>Quy tắc học tập</h2>
        <Field label="Điểm đạt bài kiểm tra (%)" hint="Dùng để xác định Đạt / Chưa đạt và trạng thái bài tập."><input type="number" min={1} max={100} value={form.passMark} onChange={(e) => setForm({ ...form, passMark: e.target.value })} /></Field>
        <Field label="Mục tiêu học mặc định mỗi ngày" hint="Áp dụng cho học sinh mới; học sinh có thể tự thay đổi.">
          <select value={form.defaultDailyGoal} onChange={(e) => setForm({ ...form, defaultDailyGoal: Number(e.target.value) })}>{[10, 15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} phút</option>)}</select>
        </Field>
        <label className="switch-row"><input type="checkbox" checked={form.allowRetake} onChange={(e) => setForm({ ...form, allowRetake: e.target.checked })} /><span><b>Cho phép làm lại bài kiểm tra</b><small>Học sinh có thể làm lại nhiều lần, hệ thống lưu điểm cao nhất.</small></span></label>
        <label className="switch-row"><input type="checkbox" checked={form.showExplanations} onChange={(e) => setForm({ ...form, showExplanations: e.target.checked })} /><span><b>Hiển thị giải thích đáp án</b><small>Hiện giải thích sau khi học sinh nộp bài.</small></span></label>
        {error && <div className="form-error">{error}</div>}
        <div className="form-actions start">
          <button className="btn btn-primary" disabled={!dirty}><Save size={15} /> Lưu cài đặt</button>
          {dirty ? <button type="button" className="btn btn-outline" onClick={() => setForm(settings)}>Hoàn tác</button> : <span className="saved-note"><CheckCircle2 size={16} /> Mọi thay đổi đã được lưu.</span>}
        </div>
      </form>

      <div className="panel settings-panel danger-zone">
        <h2>Dữ liệu demo</h2>
        <p className="muted small">Xóa toàn bộ dữ liệu đã lưu trên trình duyệt (học sinh, khóa học, tiến độ...) và khôi phục dữ liệu mẫu ban đầu.</p>
        <button className="btn btn-danger" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Khôi phục dữ liệu mẫu</button>
      </div>

      <div className="info-banner"><LockKeyhole size={20} /><div><b>Bảo mật tài khoản</b><p>Không sử dụng dữ liệu học sinh thật hoặc mật khẩu thật trong bản demo.</p></div></div>

      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} confirmLabel="Khôi phục"
        onConfirm={() => { clearAppStorage(); window.location.href = '/login' }}
        title="Khôi phục dữ liệu mẫu?" message="Mọi thay đổi sẽ bị mất và bạn sẽ bị đăng xuất. Không thể hoàn tác." />
    </>
  )
}
