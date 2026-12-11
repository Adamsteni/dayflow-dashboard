import { useState } from 'react'
import { X } from 'lucide-react'
import { ProjectOrb, TASK_BADGES, inferTaskBadge } from './Icons'
import { getLocalDateKey } from '../utils/dates'
import TimeField from './TimeField'

const CATEGORIES = ['Personal', 'Work', 'Errands', 'Health', 'Home']

function NewProjectModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Personal')
  const [dueDate, setDueDate] = useState(getLocalDateKey(0))
  const [dueTime, setDueTime] = useState('09:00')
  const [repeat, setRepeat] = useState('none')
  const [orb, setOrb] = useState('notebook')
  const [tasksText, setTasksText] = useState('')

  if (!isOpen) return null

  function resetForm() {
    setTitle('')
    setCategory('Personal')
    setDueDate(getLocalDateKey(0))
    setDueTime('09:00')
    setRepeat('none')
    setOrb('notebook')
    setTasksText('')
  }

  function handleClose() {
    resetForm()
    onClose()
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    // Turn each line in the textarea into a checklist subtask.
    const lines = tasksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    const subtasks = lines.map((line, i) => ({
      id: `st-${Date.now()}-${i}`,
      title: line,
      done: false,
    }))

    // Create a task object that matches the rest of the app's data shape.
    onCreate({
      id: `todo-${Date.now()}`,
      title: trimmedTitle,
      category,
      orb: orb || inferTaskBadge(trimmedTitle),
      dueDate: dueDate || getLocalDateKey(0),
      dueTime: dueTime || '',
      repeat,
      priority: 'medium',
      completed: false,
      started: false,
      subtasks,
    })

    resetForm()
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Create new task"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">New Task</h2>
          <button type="button" className="drawer-icon-btn" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span className="form-label">Task name</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Buy groceries"
              className="form-input"
            />
          </label>

          <div className="form-row form-row-two">
            <label className="form-field">
              <span className="form-label">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="form-input"
              />
            </label>
          </div>

          <div className="form-row form-row-date-repeat">
            <div className="form-field">
              <span className="form-label">Due time</span>
              <TimeField value={dueTime} onChange={setDueTime} />
            </div>

            <label className="form-field">
              <span className="form-label">Repeat</span>
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className="form-input"
              >
                <option value="none">No repeat</option>
                <option value="daily">Every day</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>
          </div>

          <div className="form-field">
            <span className="form-label">Pick an Icon</span>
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
                  <ProjectOrb variant={badge.id} size={30} />
                </button>
              ))}
            </div>
          </div>

          <label className="form-field">
            <span className="form-label">Checklist steps (one per line, optional)</span>
            <textarea
              rows={3}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder={'Milk\nEggs\nBread'}
              className="form-input form-textarea"
            />
          </label>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={handleClose}>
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
