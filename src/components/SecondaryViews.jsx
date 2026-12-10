import { useState } from 'react'
import { Moon, RotateCcw, Sparkles, Sun } from 'lucide-react'
import ProjectSection from './ProjectSection'
import ProjectCard from './ProjectCard'
import TaskItem from './TaskItem'
import QuickAddBar from './QuickAddBar'
import {
  isOverdueDate,
  isTodayOrOverdue,
  isUpcomingDate,
} from '../utils/dates'

export function MyTasksView({
  projects,
  onToggleTask,
  onOpenProject,
  onMoveToToday,
  onQuickAdd,
}) {
  const [filter, setFilter] = useState('all')

  const filtered = projects.filter((task) => {
    if (filter === 'today') return !task.completed && isTodayOrOverdue(task.dueDate)
    if (filter === 'upcoming') return !task.completed && isUpcomingDate(task.dueDate)
    if (filter === 'overdue') return !task.completed && isOverdueDate(task.dueDate)
    if (filter === 'done') return task.completed
    return true
  })

  return (
    <ProjectSection
      title="My Tasks"
      count={filtered.length}
      subtitle="Manage all your daily to-dos in one place."
      variant="elevated"
      action={
        <div className="filter-pills">
          {[
            { id: 'all', label: 'All' },
            { id: 'today', label: 'Today' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'done', label: 'Done' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-pill ${filter === tab.id ? 'is-active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      }
    >
      <QuickAddBar onQuickAdd={onQuickAdd} />

      <div className="task-list">
        {filtered.length === 0 ? (
          <p className="empty-hint">No tasks match this filter.</p>
        ) : (
          filtered.map((task) => (
            <TaskItem
              key={task.id}
              project={task}
              onToggle={onToggleTask}
              onOpen={onOpenProject}
              onMoveToToday={onMoveToToday}
            />
          ))
        )}
      </div>
    </ProjectSection>
  )
}

export function ProjectsGridView({ projects, onOpenProject }) {
  const [category, setCategory] = useState('All')
  const categories = ['All', 'Personal', 'Work', 'Errands', 'Health', 'Home']

  const filtered =
    category === 'All'
      ? projects
      : projects.filter((p) => (p.category || 'Personal') === category)

  return (
    <ProjectSection
      title="Lists & Categories"
      count={filtered.length}
      subtitle="Browse your tasks organized by area of life."
      variant="elevated"
      action={
        <div className="filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      }
    >
      {filtered.length === 0 ? (
        <p className="empty-hint">No tasks in this category yet.</p>
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={onOpenProject} />
          ))}
        </div>
      )}
    </ProjectSection>
  )
}

export function HelpCenterView() {
  const tips = [
    {
      title: 'Quick-add daily tasks',
      body: 'Type directly in the "Add a task for today" bar on Home and press Enter — toggle Today/Tomorrow or Daily repeat in one click.',
    },
    {
      title: 'Automatic daily habits',
      body: 'Tasks set to Daily or Weekdays automatically reset at the start of a new calendar day so your routine stays ready.',
    },
    {
      title: 'Checklist steps & rescheduling',
      body: 'Click any task row to add checklist steps, adjust due date or time, pin it to Started, or move overdue tasks to Today.',
    },
  ]

  return (
    <ProjectSection
      title="Help Center"
      subtitle="Quick tips for using Dayflow as your daily to-do list."
      variant="elevated"
    >
      <div className="help-grid">
        {tips.map((tip) => (
          <div key={tip.title} className="help-card">
            <h3 className="help-card-title">{tip.title}</h3>
            <p className="help-card-body">{tip.body}</p>
          </div>
        ))}
      </div>
    </ProjectSection>
  )
}

export function SettingsView({
  userName,
  onChangeUserName,
  onResetData,
  theme,
  onChangeTheme,
  isGlassy,
  onToggleGlassy,
}) {
  const [draftName, setDraftName] = useState(userName)
  const [saved, setSaved] = useState(false)

  function handleSave(e) {
    e.preventDefault()
    if (!draftName.trim()) return
    onChangeUserName(draftName.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const presets = [
    {
      id: 'white-glassy',
      theme: 'white',
      glassy: true,
      label: 'White & Glassy',
      desc: 'Frosted bright surfaces over soft pastel glow',
      Icon: Sun,
      previewClass: 'theme-preview-white-glassy',
    },
    {
      id: 'dark-glassy',
      theme: 'dark',
      glassy: true,
      label: 'Dark & Glassy',
      desc: 'Frosted obsidian glass over midnight aurora',
      Icon: Moon,
      previewClass: 'theme-preview-dark-glassy',
    },
    {
      id: 'white-solid',
      theme: 'white',
      glassy: false,
      label: 'Solid White',
      desc: 'Classic crisp light Dayflow mode',
      Icon: Sun,
      previewClass: 'theme-preview-white',
    },
    {
      id: 'dark-solid',
      theme: 'dark',
      glassy: false,
      label: 'Solid Dark',
      desc: 'Clean high-contrast slate night mode',
      Icon: Moon,
      previewClass: 'theme-preview-dark',
    },
  ]

  return (
    <ProjectSection
      title="Settings"
      subtitle="Personalize your daily Dayflow workspace."
      variant="elevated"
    >
      <div className="settings-theme-block">
        <div className="settings-appearance-head">
          <p className="form-label">Appearance</p>
          <button
            type="button"
            className={`glass-toggle-pill ${isGlassy ? 'is-active' : ''}`}
            onClick={onToggleGlassy}
            aria-pressed={isGlassy}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Glassy effect: {isGlassy ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div className="theme-cards-grid theme-cards-grid-4">
          {presets.map((preset) => {
            const Icon = preset.Icon
            const isActive = theme === preset.theme && isGlassy === preset.glassy
            return (
              <button
                key={preset.id}
                type="button"
                className={`theme-choice-card ${preset.previewClass} ${
                  isActive ? 'is-active' : ''
                }`}
                onClick={() => {
                  onChangeTheme(preset.theme)
                  if (isGlassy !== preset.glassy) {
                    onToggleGlassy()
                  }
                }}
              >
                <span className="theme-choice-top">
                  <Icon size={16} aria-hidden="true" />
                  <span className="theme-choice-name">{preset.label}</span>
                </span>
                <span className="theme-choice-desc">{preset.desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="settings-divider" />

      <form className="settings-form" onSubmit={handleSave}>
        <label className="form-field">
          <span className="form-label">Display name</span>
          <div className="settings-inline">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="form-input"
            />
            <button type="submit" className="primary-pill-btn">
              {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
        </label>
      </form>

      <div className="settings-divider" />

      <div className="settings-reset-row">
        <div>
          <p className="help-card-title">Reset daily tasks</p>
          <p className="help-card-body">Restore the default day-to-day sample tasks for today.</p>
        </div>
        <button type="button" className="secondary-btn" onClick={onResetData}>
          <RotateCcw size={15} />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </ProjectSection>
  )
}
