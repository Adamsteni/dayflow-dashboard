import { useEffect, useState } from 'react'
import { Bell, Calendar, Clock, Plus, Repeat, Star, Tag, Trash2, X } from 'lucide-react'
import { ProjectOrb, TASK_BADGES } from './Icons'
import { formatRelativeDueDate, formatTimeDisplay, getLocalDateKey, isOverdueDate } from '../utils/dates'
import { playAlarmSound } from '../utils/notifications'
import TimeField from './TimeField'

const CATEGORIES = ['Personal', 'Work', 'Errands', 'Health', 'Home']
const REPEATS = [
  { value: 'none', label: 'No repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
]

function ProjectDrawer({
  project,
  onClose,
  onUpdateProject,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
  onToggleProjectComplete,
  onToggleStarted,
  onDeleteProject,
  onToggleReminder,
}) {
  const [newTaskText, setNewTaskText] = useState('')
  const [reminderMessage, setReminderMessage] = useState('')
  const [reminderSaving, setReminderSaving] = useState(false)

  useEffect(() => {
    setReminderMessage('')
  }, [project?.id])

  if (!project) return null

  const subtasks = project.subtasks || []
  const completedCount = subtasks.filter((s) => s.done).length
  const totalCount = subtasks.length
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : project.completed ? 100 : 0
  const overdue = !project.completed && isOverdueDate(project.dueDate)

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = newTaskText.trim()
    if (!trimmed) return
    onAddSubtask(project.id, trimmed)
    setNewTaskText('')
  }

  async function handleReminderChange(event) {
    setReminderSaving(true)
    setReminderMessage('')
    const enabled = event.target.checked
    const saved = await onToggleReminder(project.id, enabled)
    setReminderSaving(false)
    if (!saved) {
      setReminderMessage('Allow browser notifications to turn on task reminders.')
    }
  }

  function testVibration() {
    if ('vibrate' in navigator) {
      const accepted = navigator.vibrate([180, 100, 180])
      setReminderMessage(accepted
        ? 'The browser accepted the vibration test. If you did not feel it, check your phone’s vibration settings.'
        : 'This browser could not start vibration.')
    } else {
      setReminderMessage('Vibration is not supported by this device or browser.')
    }
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="project-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <ProjectOrb variant={project.orb} size={40} />
            <div className="drawer-title-block">
              <input
                type="text"
                className="drawer-title-input"
                value={project.title}
                onChange={(e) => onUpdateProject(project.id, { title: e.target.value })}
                placeholder="Task name"
                aria-label="Task name"
              />
              <div className="drawer-meta">
                <span className={overdue ? 'is-overdue-text' : ''}>
                  {formatRelativeDueDate(project.dueDate)} • {formatTimeDisplay(project.dueTime)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="drawer-icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-actions-bar">
          <button
            type="button"
            className={`drawer-chip-btn ${project.completed ? 'is-active' : ''}`}
            onClick={() => onToggleProjectComplete(project.id)}
          >
            {project.completed ? 'Completed' : 'Mark Complete'}
          </button>

          <button
            type="button"
            className={`drawer-chip-btn ${project.started ? 'is-starred' : ''}`}
            onClick={() => onToggleStarted(project.id)}
          >
            <Star size={14} fill={project.started ? 'currentColor' : 'none'} />
            <span>{project.started ? 'Pinned' : 'Pin to Started'}</span>
          </button>

          <button
            type="button"
            className="drawer-chip-btn is-danger"
            onClick={() => onDeleteProject(project.id)}
            aria-label="Delete task"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>

        <div className="drawer-schedule-grid">
          <label className="drawer-field">
            <span className="drawer-field-label">
              <Calendar size={12} /> Date
            </span>
            <input
              type="date"
              value={project.dueDate || getLocalDateKey(0)}
              onChange={(e) => onUpdateProject(project.id, { dueDate: e.target.value })}
              className="drawer-field-input"
            />
          </label>

          <div className="drawer-field">
            <span className="drawer-field-label">
              <Clock size={12} /> Time
            </span>
            <TimeField
              value={project.dueTime || '09:00'}
              onChange={(nextTime) => onUpdateProject(project.id, { dueTime: nextTime })}
            />
          </div>

          <div className="drawer-field drawer-reminder-field">
            <span className="drawer-field-label"><Bell size={12} /> Reminder</span>
            <label className="drawer-reminder-control">
              <input
                type="checkbox"
                checked={Boolean(project.reminderEnabled)}
                disabled={reminderSaving}
                onChange={handleReminderChange}
                aria-label={`Reminder for ${project.title}`}
              />
              <span>{project.reminderEnabled ? 'On' : 'Notify at task time'}</span>
            </label>
            <span className="drawer-reminder-hint">Uses 9:00 AM if no time is set.</span>
            {project.reminderEnabled && (
              <div className="drawer-reminder-options">
                <select
                  className="drawer-field-input"
                  value={project.reminderSound || 'chime'}
                  onChange={(event) => onUpdateProject(project.id, { reminderSound: event.target.value })}
                  aria-label="Reminder sound"
                >
                  <option value="chime">Classic alarm</option>
                  <option value="bell">Alternating alarm</option>
                  <option value="digital">Rapid alarm</option>
                  <option value="vibrate">Silent + vibrate</option>
                </select>
                {project.reminderSound === 'vibrate' ? (
                  <button type="button" className="reminder-preview-btn" onClick={testVibration}>Test vibration</button>
                ) : (
                  <button type="button" className="reminder-preview-btn" onClick={() => playAlarmSound(project.reminderSound || 'chime', { repeats: 2 })}>Preview alarm</button>
                )}
              </div>
            )}
          </div>

          <label className="drawer-field">
            <span className="drawer-field-label">
              <Repeat size={12} /> Repeat
            </span>
            <select
              value={project.repeat || 'none'}
              onChange={(e) => onUpdateProject(project.id, { repeat: e.target.value })}
              className="drawer-field-input"
            >
              {REPEATS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <label className="drawer-field">
            <span className="drawer-field-label">
              <Tag size={12} /> List
            </span>
            <select
              value={project.category || 'Personal'}
              onChange={(e) => onUpdateProject(project.id, { category: e.target.value })}
              className="drawer-field-input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        {reminderMessage && <p className="drawer-reminder-message" role="status">{reminderMessage}</p>}

        <div className="drawer-icon-picker">
          <span className="drawer-field-label">Task icon</span>
          <div className="orb-picker">
            {TASK_BADGES.map((badge) => (
              <button
                key={badge.id}
                type="button"
                className={`orb-choice ${project.orb === badge.id ? 'is-selected' : ''}`}
                onClick={() => onUpdateProject(project.id, { orb: badge.id })}
                aria-label={`Change icon to ${badge.label}`}
                title={badge.label}
              >
                <ProjectOrb variant={badge.id} size={28} />
              </button>
            ))}
          </div>
        </div>

        {totalCount > 0 && (
          <div className="drawer-progress-card">
            <div className="drawer-progress-top">
              <span className="drawer-progress-label">Checklist progress</span>
              <span className="drawer-progress-stat">
                {completedCount} of {totalCount} done ({pct}%)
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <form className="drawer-add-form" onSubmit={handleAdd}>
          <input
            type="text"
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            placeholder="Add a checklist step..."
            className="drawer-add-input"
          />
          <button type="submit" className="drawer-add-btn">
            <Plus size={16} />
            <span>Add</span>
          </button>
        </form>

        <div className="drawer-subtasks">
          <p className="drawer-section-label">Checklist steps</p>
          {subtasks.length === 0 ? (
            <p className="empty-hint">
              Single-step task. Add checklist steps above if you want to break it down.
            </p>
          ) : (
            <ul className="subtask-list">
              {subtasks.map((subtask) => (
                <li key={subtask.id} className={`subtask-row ${subtask.done ? 'is-done' : ''}`}>
                  <label className="task-check-wrap">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={subtask.done}
                      onChange={() => onToggleSubtask(project.id, subtask.id)}
                    />
                    <span className="task-checkbox-custom" aria-hidden="true" />
                  </label>
                  <span className="subtask-title">{subtask.title}</span>
                  <button
                    type="button"
                    className="subtask-remove-btn"
                    onClick={() => onDeleteSubtask(project.id, subtask.id)}
                    aria-label={`Remove ${subtask.title}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}

export default ProjectDrawer
