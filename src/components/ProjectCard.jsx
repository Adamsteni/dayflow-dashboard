import { IconCalendar3D, ProjectOrb } from './Icons'
import { formatRelativeDueDate, formatTimeDisplay, isOverdueDate } from '../utils/dates'

function ProjectCard({ project, onOpen }) {
  const subtasks = project.subtasks || []
  const completedCount = subtasks.filter((s) => s.done).length
  const totalCount = subtasks.length
  const pct =
    totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : project.completed
        ? 100
        : 0

  const overdue = !project.completed && isOverdueDate(project.dueDate)
  const badgeText = project.completed
    ? 'Completed'
    : overdue
      ? 'Overdue'
      : formatRelativeDueDate(project.dueDate)

  return (
    <button type="button" className="project-card" onClick={() => onOpen(project.id)}>
      <div className="project-card-top">
        <ProjectOrb variant={project.orb} size={42} />
        <span
          className={`project-card-badge ${
            project.completed
              ? 'status-completed'
              : overdue
                ? 'status-overdue'
                : 'status-today'
          }`}
        >
          {badgeText}
        </span>
      </div>

      <h3 className="project-card-title">{project.title}</h3>
      <p className="project-card-subtitle">
        {totalCount > 0
          ? `${completedCount} of ${totalCount} steps completed`
          : project.category || 'Daily task'}
      </p>

      {totalCount > 0 && (
        <div className="project-card-progress">
          <div className="progress-bar" aria-hidden="true">
            <div
              className="progress-fill"
              style={{ width: `${project.completed ? 100 : pct}%` }}
            />
          </div>
        </div>
      )}

      <div className="project-card-meta">
        <IconCalendar3D size={14} />
        <span>
          {formatRelativeDueDate(project.dueDate)} • {formatTimeDisplay(project.dueTime)}
        </span>
      </div>
    </button>
  )
}

export default ProjectCard
