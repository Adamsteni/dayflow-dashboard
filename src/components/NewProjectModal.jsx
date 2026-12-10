import { useState } from 'react'
import { X } from 'lucide-react'
import { ProjectOrb, TASK_BADGES } from './Icons'
import { getLocalDateKey } from '../utils/dates'

const CATEGORIES = ['Personal', 'Work', 'Errands', 'Health', 'Home']

function NewProjectModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(() => getLocalDateKey(0))
  const [dueTime, setDueTime] = useState('09:00')
  const [repeat, setRepeat] = useState('none')
  const [category, setCategory] = useState('Personal')
  const [orb, setOrb] = useState('sparkles')
  const [tasksText, setTasksText] = useState('')

  if (!isOpen) return null

  const todayKey = getLocalDateKey(0)
  const tomorrowKey = getLocalDateKey(1)
  const nextWeekKey = getLocalDateKey(7)

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    const lines = tasksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    const subtasks = lines.map((line, i) => ({
      id: `st-${Date.now()}-${i}`,
      title: line,
      done: false,
    }))

    onCreate({
      id: `todo-${Date.now()}`,
      title: trimmedTitle,
      category,
      orb,
      dueDate: dueDate || todayKey,
      dueTime,
      repeat,
      priority: 'medium',
      completed: false,
      started: false,
      subtasks,
    })

    setTitle('')
    setTasksText('')
    setRepeat('none')
    setDueDate(todayKey)
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Add new task"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">New Task</h2>
          <button type="button" className="drawer-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span className="form-label">What needs to get done?</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Call electrician, finish slide deck, buy coffee..."
              className="form-input"
            />
          </label>

          <div className="form-field">
            <span className="form-label">Quick schedule</span>
            <div className="quick-date-row">
              <button
                type="button"
                className={`quick-chip ${dueDate === todayKey ? 'is-active' : ''}`}
                onClick={() => setDueDate(todayKey)}
              >
                Today
              </button>
              <button
                type="button"
                className={`quick-chip ${dueDate === tomorrowKey ? 'is-active' : ''}`}
                onClick={() => setDueDate(tomorrowKey)}
              >
                Tomorrow
              </button>
              <button
                type="button"
                className={`quick-chip ${dueDate === nextWeekKey ? 'is-active' : ''}`}
                onClick={() => setDueDate(nextWeekKey)}
              >
                Next week
              </button>
            </div>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span className="form-label">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Time</span>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Repeat</span>
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className="form-input"
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>
          </div>

          <div className="form-row-two">
            <label className="form-field">
              <span className="form-label">List / Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <div className="form-field">
              <span className="form-label">Task icon</span>
              <div className="orb-picker">
                {TASK_BADGES.map((badge) => (
                  <button
                    key={badge.id}
                    type="button"
                    className={`orb-choice ${orb === badge.id ? 'is-selected' : ''}`}
                    onClick={() => setOrb(badge.id)}
                    aria-label={`Select ${badge.label} icon`}
                    title={badge.label}
                  >
                    <ProjectOrb variant={badge.id} size={28} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="form-field">
            <span className="form-label">Checklist steps (optional, one per line)</span>
            <textarea
              rows={3}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder={'Step 1\nStep 2\nStep 3'}
              className="form-input form-textarea"
            />
          </label>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-pill-btn">
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewProjectModal
