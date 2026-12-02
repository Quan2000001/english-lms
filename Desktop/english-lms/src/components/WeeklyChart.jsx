import { dateKey, weekdayShort } from '../lib/format'

/** Biểu đồ cột thời gian học theo ngày. `days` = [{ date, key, minutes }] */
export function WeeklyChart({ days, goal = 0, height = 130 }) {
  const max = Math.max(goal, ...days.map((d) => d.minutes), 1)
  const today = dateKey()
  return (
    <div className="week-chart" role="img" aria-label="Biểu đồ thời gian học theo ngày">
      <div className="week-plot" style={{ height }}>
        {goal > 0 && (
          <div className="goal-line" style={{ bottom: `${(goal / max) * 100}%` }}>
            <span>Mục tiêu {goal}p</span>
          </div>
        )}
        {days.map((d) => (
          <div className="week-bar" key={d.key} title={`${d.minutes} phút`}>
            <div className={`week-bar-fill ${d.key === today ? 'today' : ''} ${goal && d.minutes >= goal ? 'reached' : ''}`} style={{ height: `${(d.minutes / max) * 100}%` }}>
              {d.minutes > 0 && <span>{d.minutes}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="week-labels">
        {days.map((d) => <small key={d.key} className={d.key === today ? 'today' : ''}>{d.key === today ? 'Nay' : weekdayShort(d.date)}</small>)}
      </div>
    </div>
  )
}
