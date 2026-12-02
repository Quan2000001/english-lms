import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { TriangleAlert, X } from 'lucide-react'

export function Modal({ open, title, subtitle, onClose, children, footer, size = 'md' }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current?.() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Focus phần tử nhập liệu đầu tiên để thao tác nhanh bằng bàn phím.
    const t = setTimeout(() => dialogRef.current?.querySelector('input,select,textarea,button.btn-primary')?.focus(), 30)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; clearTimeout(t) }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head">
          <div><h2 id="modal-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Xác nhận', tone = 'danger', onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="sm"
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Hủy</button>
        <button className={`btn ${tone === 'danger' ? 'btn-danger-solid' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
      </>}>
      <div className="confirm-body">
        <div className={`confirm-icon ${tone}`}><TriangleAlert size={22} /></div>
        <p>{message}</p>
      </div>
    </Modal>
  )
}
