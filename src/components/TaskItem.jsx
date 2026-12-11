import { ChevronRight, Repeat } from 'lucide-react'
import { IconCalendar3D, ProjectOrb } from './Icons'
import {
  formatRelativeDueDate,
  formatTimeDisplay,
  isOverdueDate,
} from '../utils/dates'

const REPEAT_LABELS = {
  daily: 'Daily',
  weekdays: 'Weekdays',
  weekly: 'Weekly',
}

function TaskItem({
  project,
  onToggle,
  onOpen,
  onMoveToToday,
  onScheduleDrop,
  showCheckbox = true,
  isSelected = false,
  subtitleOverride,
  duePrefix = 'Due:',
}) {
  const subtasks = project.subtasks || []
  const completedCount = subtasks.filter((s) => s.done).length
  const totalCount = subtasks.length
  const overdue = !project.completed && isOverdueDate(project.dueDate)
  const repeatLabel = REPEAT_LABELS[project.repeat]
  const dateLabel = formatRelativeDueDate(project.dueDate)
  const timeLabel = formatTimeDisplay(project.dueTime)

  let subtitle = project.category || 'Daily task'
  if (totalCount > 0) {
    subtitle = `${completedCount} of ${totalCount} steps completed`
  }

  return (
    <div
      draggable={Boolean(onScheduleDrop)}
      onDragStart={onScheduleDrop ? (event) => {
        event.dataTransfer.setData('text/plain', project.id)
        event.dataTransfer.effectAllowed = 'move'
      } : undefined}
      className={`task-row ${project.completed ? 'is-completed' : ''} ${
        overdue ? 'is-overdue' : ''
      } ${isSelected ? 'is-selected' : ''}`}
    >
      {showCheckbox && (
        <label className="task-check-wrap" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            className="task-checkbox"
            checked={project.completed}
            onChange={() => onToggle(project.id)}
            aria-label={`Mark ${project.title} as ${
              project.completed ? 'incomplete' : 'complete'
            }`}
          />
          <span className="task-checkbox-custom" aria-hidden="true" />
        </label>
      )}

      <button
        type="button"
        className="task-row-trigger"
        onClick={() => onOpen(project.id)}
      >
        <ProjectOrb variant={project.orb} size={38} />

        <div className="task-main">
          <div className="task-title-line">
            <p className="task-title">{project.title}</p>
            {repeatLabel && (
              <span className="task-repeat-pill">
                <Repeat size={11} aria-hidden="true" />
                <span>{repeatLabel}</span>
              </span>
            )}
            {overdue && <span className="task-overdue-pill">Overdue</span>}
          </div>
          <p className="task-subtitle">
            {subtitle}
            {totalCount > 0 && project.category ? ` • ${project.category}` : ''}
          </p>
        </div>

        <div className="task-meta">
          {overdue && onMoveToToday && (
            <span
              role="button"
              tabIndex={0}
              className="move-today-btn"
              onClick={(e) => {
                e.stopPropagation()
                onMoveToToday(project.id)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.stopPropagation()
                  onMoveToToday(project.id)
                }
              }}
            >
              Move to today
            </span>
          )}
          <span className="task-meta-icon">
            <IconCalendar3D size={15} />
          </span>
          <span className={`task-meta-date ${overdue ? 'is-overdue-text' : ''}`}>
            {dateLabel === 'Today' || dateLabel === 'Yesterday' || dateLabel === 'Tomorrow'
              ? dateLabel
              : `${duePrefix} ${dateLabel}`}
          </span>
          <span className="task-meta-dot" aria-hidden="true">
            •
          </span>
          <span className="task-meta-time">{timeLabel}</span>
          <ChevronRight size={15} className="task-row-chevron" aria-hidden="true" />
        </div>
      </button>
    </div>
  )
}

export default TaskItem
