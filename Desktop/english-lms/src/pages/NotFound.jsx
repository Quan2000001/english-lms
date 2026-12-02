import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { useDocumentTitle } from '../lib/hooks'

export default function NotFound({ home = '/', title = 'Không tìm thấy trang', message = 'Trang bạn tìm không tồn tại hoặc đã bị di chuyển.' }) {
  useDocumentTitle('404')
  return (
    <div className="not-found">
      <div className="not-found-code">404</div>
      <div className="empty-icon"><Compass size={28} /></div>
      <h1>{title}</h1>
      <p className="muted">{message}</p>
      <Link to={home} className="btn btn-primary"><ArrowLeft size={16} /> Về trang chủ</Link>
    </div>
  )
}
