import { Flame, ListChecks, Timer } from 'lucide-react'
import { getLocalDateKey, parseDateKey, toDateKey } from '../utils/dates'

function getWeekDays(todayKey) {
  const today = parseDateKey(todayKey)
  const mondayOffset = -((today.getDay() + 6) % 7)
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + mondayOffset)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index)
    return { key: toDateKey(date), date, label: date.toLocaleDateString('en-US', { weekday: 'short' }) }
  })
}

function countForDay(completionDays, dateKey) {
  const entry = completionDays?.[dateKey]
  return Array.isArray(entry) ? entry.length : Number(entry) || 0
}

function WeeklyInsights({ completionDays, focusMinutesByDate }) {
  const todayKey = getLocalDateKey()
  const week = getWeekDays(todayKey)
  const days = week.map((day) => ({
    ...day,
    completed: countForDay(completionDays, day.key),
    focusMinutes: Number(focusMinutesByDate?.[day.key]) || 0,
  }))
  const completedThisWeek = days.reduce((total, day) => total + day.completed, 0)
  const productiveDays = days.filter((day) => day.completed > 0 || day.focusMinutes > 0).length
  const focusThisWeek = days.reduce((total, day) => total + day.focusMinutes, 0)
  const maxCompleted = Math.max(1, ...days.map((day) => day.completed))

  let streak = 0
  const hasActivity = (dateKey) =>
    countForDay(completionDays, dateKey) > 0 || Number(focusMinutesByDate?.[dateKey]) > 0
  let offset = hasActivity(todayKey) ? 0 : 1
  while (offset < 366 && hasActivity(getLocalDateKey(-offset))) {
    streak += 1
    offset += 1
  }

  const focusLabel = focusThisWeek >= 60
    ? `${Math.floor(focusThisWeek / 60)}h ${focusThisWeek % 60}m`
    : `${focusThisWeek}m`

  return (
    <section className="weekly-insights" aria-label="Weekly insights">
      <div className="weekly-insights-header">
        <div>
          <p className="weekly-eyebrow">YOUR PROGRESS</p>
          <h2>This week</h2>
        </div>
        <span className="weekly-days-badge">{productiveDays} of 7 active days</span>
      </div>

      <div className="weekly-metrics">
        <div className="weekly-metric">
          <span className="weekly-metric-icon streak"><Flame size={16} /></span>
          <strong>{streak}</strong>
          <span>day streak</span>
        </div>
        <div className="weekly-metric">
          <span className="weekly-metric-icon completed"><ListChecks size={16} /></span>
          <strong>{completedThisWeek}</strong>
          <span>tasks done</span>
        </div>
        <div className="weekly-metric">
          <span className="weekly-metric-icon focus"><Timer size={16} /></span>
          <strong>{focusLabel}</strong>
          <span>focus time</span>
        </div>
      </div>

      <div className="weekly-activity" aria-label="Tasks completed each day this week">
        {days.map((day) => {
          const height = day.completed ? Math.max(8, Math.round((day.completed / maxCompleted) * 26)) : 4
          return (
            <div className={`weekly-day ${day.key === todayKey ? 'is-today' : ''}`} key={day.key}>
              <span className="weekly-bar-track"><span className="weekly-bar" style={{ height }} /></span>
              <span className="weekly-day-label">{day.label}</span>
            </div>
          )
        })}
      </div>
      {completedThisWeek === 0 && focusThisWeek === 0 && (
        <p className="weekly-empty-hint">Your weekly tracking starts with your next completed task or focus session.</p>
      )}
    </section>
  )
}

export default WeeklyInsights
