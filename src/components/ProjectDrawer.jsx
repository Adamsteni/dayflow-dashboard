import { useState } from 'react'
import { Calendar, Clock, Plus, Repeat, Star, Tag, Trash2, X } from 'lucide-react'
import { ProjectOrb, TASK_BADGES } from './Icons'
import { formatRelativeDueDate, formatTimeDisplay, getLocalDateKey, isOverdueDate } from '../utils/dates'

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
}) {
  const [newTaskText, setNewTaskText] = useState('')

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
            <div>
              <h2 className="drawer-title">{project.title}</h2>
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

          <label className="drawer-field">
            <span className="drawer-field-label">
              <Clock size={12} /> Time
            </span>
            <input
              type="time"
              value={project.dueTime || ''}
              onChange={(e) => onUpdateProject(project.id, { dueTime: e.target.value })}
              className="drawer-field-input"
            />
          </label>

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
