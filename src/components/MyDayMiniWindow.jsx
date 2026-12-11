import { useState } from 'react'
import { Check, Plus, Pin, Timer, X } from 'lucide-react'
import { inferTaskBadge } from './Icons'
import { isTodayOrOverdue } from '../utils/dates'
import './MyDayMiniWindow.css'

function formatRemaining(seconds = 0) {
  const safeSeconds = Math.max(0, seconds)
  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const remainder = safeSeconds % 60
  return hours
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

function MyDayMiniWindow({ tasks, todayKey, formattedToday, onToggleTask, onAddTask, focusState, onClose, isAlwaysOnTop }) {
  const [draft, setDraft] = useState('')
  const dayTasks = tasks
    .filter((task) => isTodayOrOverdue(task.dueDate, todayKey))
    .sort((a, b) => (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99'))
  const openCount = dayTasks.filter((task) => !task.completed).length

  function submitTask(event) {
    event.preventDefault()
    const title = draft.trim()
    if (!title) return
    onAddTask({
      id: `todo-${Date.now()}`,
      title,
      category: 'Personal',
      orb: inferTaskBadge(title),
      dueDate: todayKey,
      dueTime: '',
      repeat: 'none',
      priority: 'medium',
      completed: false,
      started: false,
      subtasks: [],
    })
    setDraft('')
  }

  return (
    <section className={`dayflow-mini-window ${isAlwaysOnTop ? 'is-pinned' : 'is-inline'}`} aria-label="Dayflow My Day mini view">
      <header className="dayflow-mini-header">
        <div className="dayflow-mini-brand">
          <span className="dayflow-mini-mark" aria-hidden="true">D</span>
          <span>Dayflow</span>
        </div>
        <button type="button" className="dayflow-mini-close" onClick={onClose} aria-label="Close My Day mini view">
          <X size={17} aria-hidden="true" />
        </button>
        <div className="dayflow-mini-title-row">
          <div>
            <h2>My Day</h2>
            <p>{formattedToday}</p>
          </div>
          {isAlwaysOnTop && <span className="dayflow-mini-pin-label"><Pin size={13} fill="currentColor" /> Always on top</span>}
        </div>
      </header>

      {focusState?.status && focusState.status.phase !== 'complete' && (
        <div className={`dayflow-mini-focus is-${focusState.status.phase}`}>
          <span className="dayflow-mini-focus-icon"><Timer size={16} aria-hidden="true" /></span>
          <span className="dayflow-mini-focus-copy">
            <strong>{focusState.status.phase === 'break' ? 'Break time' : 'Focus session'}</strong>
            <small>{focusState.taskTitle || focusState.focusGoal || 'Stay with your task'}</small>
          </span>
          <strong className="dayflow-mini-countdown">{formatRemaining(focusState.status.secondsLeft)}</strong>
        </div>
      )}

      <div className="dayflow-mini-list-heading">
        <span>Today</span>
        <span>{openCount} left</span>
      </div>
      <div className="dayflow-mini-task-list">
        {dayTasks.length ? dayTasks.map((task) => (
          <label className={`dayflow-mini-task ${task.completed ? 'is-complete' : ''}`} key={task.id}>
            <input type="checkbox" checked={Boolean(task.completed)} onChange={() => onToggleTask(task.id)} aria-label={`Mark ${task.title} as ${task.completed ? 'not done' : 'done'}`} />
            <span className="dayflow-mini-check" aria-hidden="true"><Check size={12} /></span>
            <span className="dayflow-mini-task-title">{task.title}</span>
            {task.dueTime && <time>{task.dueTime}</time>}
          </label>
        )) : (
          <p className="dayflow-mini-empty">Nothing planned for today. Add a task below.</p>
        )}
      </div>

      <form className="dayflow-mini-add" onSubmit={submitTask}>
        <Plus size={17} aria-hidden="true" />
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add a task" aria-label="Add a task for today" />
        <button type="submit" aria-label="Add task" disabled={!draft.trim()}><Plus size={16} /></button>
      </form>
      {!isAlwaysOnTop && <p className="dayflow-mini-support-note">This mini view stays in Dayflow. Use a supported desktop browser for an always-on-top window.</p>}
    </section>
  )
}

export default MyDayMiniWindow
