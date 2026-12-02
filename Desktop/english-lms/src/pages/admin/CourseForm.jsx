import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { Field } from '../../components/ui'
import { COURSE_COLORS, GRADES, LEVELS } from '../../data/courses'

export const emptyCourse = { title: '', subtitle: '', grade: 'Grade 10', level: 'B1', category: '', color: 'blue', status: 'Draft', description: '' }

/** Modal tạo / sửa thông tin khóa học. */
export function CourseFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(() => ({ ...emptyCourse, ...initial }))
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (form.title.trim().length < 3) errs.title = 'Tên khóa học cần ít nhất 3 ký tự.'
    if (form.description.trim().length > 300) errs.description = 'Mô tả tối đa 300 ký tự.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSave({
      ...form,
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || 'New course',
      category: form.category.trim() || 'General English',
      description: form.description.trim() || 'Khóa học mới được tạo.',
    })
  }

  return (
    <Modal open onClose={onClose} size="lg" title={initial?.id ? 'Sửa khóa học' : 'Tạo khóa học mới'} subtitle="Khóa học ở trạng thái Nháp sẽ không hiển thị với học sinh."
      footer={<><button className="btn btn-outline" onClick={onClose}>Hủy</button><button className="btn btn-primary" form="course-form">{initial?.id ? 'Lưu thay đổi' : 'Tạo khóa học'}</button></>}>
      <form id="course-form" className="form-grid" onSubmit={submit} noValidate>
        <Field label="Tên khóa học" error={errors.title} full><input value={form.title} onChange={set('title')} placeholder="Ví dụ: English for Grade 10" /></Field>
        <Field label="Phụ đề"><input value={form.subtitle} onChange={set('subtitle')} placeholder="Unit 9 · Global Success" /></Field>
        <Field label="Chủ đề"><input value={form.category} onChange={set('category')} placeholder="Reading & Writing" /></Field>
        <Field label="Khối lớp"><select value={form.grade} onChange={set('grade')}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></Field>
        <Field label="Trình độ (CEFR)"><select value={form.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
        <Field label="Trạng thái"><select value={form.status} onChange={set('status')}><option value="Draft">Nháp</option><option value="Published">Xuất bản</option></select></Field>
        <Field label="Màu ảnh bìa">
          <div className="color-picker">
            {COURSE_COLORS.map((c) => <button type="button" key={c} className={`swatch course-cover ${c} ${form.color === c ? 'selected' : ''}`} onClick={() => setForm({ ...form, color: c })} aria-label={c} />)}
          </div>
        </Field>
        <Field label="Mô tả" error={errors.description} hint={`${form.description.length}/300 ký tự`} full>
          <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Giới thiệu ngắn về khóa học..." />
        </Field>
      </form>
    </Modal>
  )
}
