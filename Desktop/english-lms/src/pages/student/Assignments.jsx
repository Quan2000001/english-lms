import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, ClipboardCheck } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useProgress } from '../../context/ProgressContext'
import { EmptyState, PageTitle, Tabs } from '../../components/ui'
import { ASSIGNMENT_STATUS, assignmentStatus, typeIcon } from '../../lib/learning'
import { relativeDue, shortDate } from '../../lib/format'
import { useDocumentTitle } from '../../lib/hooks'
import { seedAssignments } from '../../data/people'

export default function AssignmentsPage() {
  useDocumentTitle('Bài tập')
  const { courses, settings } = useData()
  const progress = useProgress()
  const [tab, setTab] = useState('all')

  const items = seedAssignments
    .filter((a) => courses.some((c) => c.id === a.courseId && c.status === 'Published'))
    .map((a) => ({ ...a, ...assignmentStatus(a, progress, settings.passMark), course: courses.find((c) => c.id === a.courseId) }))
    .sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.daysLeft - b.daysLeft)

  const groups = {
    all: items,
    todo: items.filter((x) => x.status === 'todo' || x.status === 'retry'),
    overdue: items.filter((x) => x.status === 'overdue'),
    done: items.filter((x) => x.status === 'done'),
  }
  const list = groups[tab]

  return (
    <>
      <PageTitle eyebrow="MY LEARNING" title="Bài tập" subtitle="Danh sách bài tập và nhiệm vụ học tập của bạn. Trạng thái được cập nhật tự động theo tiến độ học." />
      <div className="panel table-panel">
        <div className="table-toolbar">
          <Tabs value={tab} onChange={setTab} className="flat" tabs={[
            { value: 'all', label: 'Tất cả', count: groups.all.length },
            { value: 'todo', label: 'Cần làm', count: groups.todo.length },
            { value: 'overdue', label: 'Quá hạn', count: groups.overdue.length },
            { value: 'done', label: 'Đã hoàn thành', count: groups.done.length },
          ]} />
        </div>
        {list.length === 0 ? <EmptyState icon={ClipboardCheck} title="Không có bài tập" message="Không có bài tập nào trong mục này." /> : (
          <div className="responsive-table">
            <table>
              <thead><tr><th>Tên bài tập</th><th>Loại</th><th>Hạn nộp</th><th>Trạng thái</th><th>Kết quả</th><th /></tr></thead>
              <tbody>
                {list.map((x) => {
                  const Icon = typeIcon(x.type)
                  const meta = ASSIGNMENT_STATUS[x.status]
                  return (
                    <tr key={x.id}>
                      <td><div className="table-person"><span className="avatar square"><Icon size={15} /></span><div><b>{x.title}</b><small>{x.course.grade} · {x.course.title}</small></div></div></td>
                      <td>{x.type}</td>
                      <td><b>{shortDate(x.due)}</b><small className={x.status === 'overdue' ? 'text-danger' : x.daysLeft <= 2 && x.status !== 'done' ? 'text-warning' : ''}>{x.status === 'done' ? 'Đã xong' : relativeDue(x.daysLeft)}</small></td>
                      <td><span className={`status-pill ${meta.className}`}>{meta.label}</span></td>
                      <td>{x.result || '—'}</td>
                      <td>
                        <Link to={x.quizId ? `/examinations/${x.quizId}` : `/lessons/${x.lessonId}`} className="text-link">
                          {x.status === 'done' ? 'Xem lại' : x.status === 'retry' ? 'Làm lại' : 'Làm bài'} <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="muted tiny table-note">Bài kiểm tra cần đạt tối thiểu {settings.passMark}% để được tính là hoàn thành.</p>
    </>
  )
}
