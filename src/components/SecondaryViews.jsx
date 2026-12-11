import { useState } from 'react'
import { ImagePlus, LogOut, Moon, RotateCcw, Sparkles, Sun, Smartphone, Trash2 } from 'lucide-react'
import ProjectSection from './ProjectSection'
import './AccountSettings.css'
import ProjectCard from './ProjectCard'
import TaskItem from './TaskItem'
import QuickAddBar from './QuickAddBar'
import {
  isOverdueDate,
  isTodayOrOverdue,
  isUpcomingDate,
} from '../utils/dates'

const ACCENT_PRESETS = ['#4f46e5', '#0284c7', '#059669', '#e11d48', '#d97706', '#7c3aed']

function compressWallpaper(file) {
  if (!file?.type?.startsWith('image/')) {
    return Promise.reject(new Error('Choose an image file to use as your background.'))
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('This photo could not be opened. Try another image.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('This photo format could not be read by your browser.'))
      image.onload = () => {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Photo editing is not available in this browser.'))
          return
        }

        for (const [maxSize, quality] of [[1440, 0.76], [1080, 0.68], [850, 0.6]]) {
          const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight))
          canvas.width = Math.round(image.naturalWidth * scale)
          canvas.height = Math.round(image.naturalHeight * scale)
          context.fillStyle = '#f7f7f9'
          context.fillRect(0, 0, canvas.width, canvas.height)
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          let dataUrl = canvas.toDataURL('image/webp', quality)
          if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/jpeg', quality)
          if (dataUrl.length <= 1_500_000) {
            resolve(dataUrl)
            return
          }
        }
        reject(new Error('That photo is too large to save. Please choose a smaller image.'))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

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
      headerClassName="my-tasks-header"
      action={
        <div className="filter-pills my-task-filters">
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
              aria-pressed={filter === tab.id}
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

export function ProjectsGridView({ projects, onOpenProject, onToggleTask }) {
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
      headerClassName="projects-categories-header"
      action={
        <div className="filter-pills project-category-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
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
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={onOpenProject}
              onToggle={onToggleTask}
            />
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
  accountEmail,
  accountSyncStatus,
  onSignOut,
  onDeleteAccount,
  onChangeUserName,
  onResetData,
  theme,
  onChangeTheme,
  isGlassy,
  onToggleGlassy,
  accentColor,
  onChangeAccentColor,
  wallpaper,
  onChangeWallpaper,
  onResetPersonalization,
}) {
  const [draftName, setDraftName] = useState(userName)
  const [saved, setSaved] = useState(false)
  const [wallpaperMessage, setWallpaperMessage] = useState('')
  const [deleteAccountBusy, setDeleteAccountBusy] = useState(false)
  const [accountMessage, setAccountMessage] = useState('')

  async function handleDeleteAccount() {
    const confirmed = window.confirm('Permanently delete your Dayflow account and all synced tasks and settings? This cannot be undone.')
    if (!confirmed) return
    setDeleteAccountBusy(true)
    setAccountMessage('')
    try {
      await onDeleteAccount?.()
    } catch (error) {
      setAccountMessage(error.message || 'Could not delete your account. Please try again.')
    } finally {
      setDeleteAccountBusy(false)
    }
  }

  function handleSave(e) {
    e.preventDefault()
    if (!draftName.trim()) return
    onChangeUserName(draftName.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  async function handleWallpaperUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setWallpaperMessage('Preparing photo…')
    try {
      const optimizedPhoto = await compressWallpaper(file)
      if (!onChangeWallpaper(optimizedPhoto)) throw new Error('There is not enough browser storage for this photo.')
      setWallpaperMessage('Photo background saved.')
    } catch (error) {
      setWallpaperMessage(error.message || 'Could not save this photo.')
    } finally {
      event.target.value = ''
    }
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

        <button
          type="button"
          className={`system-theme-choice ${theme === 'system' ? 'is-active' : ''}`}
          onClick={() => onChangeTheme('system')}
          aria-pressed={theme === 'system'}
        >
          <Smartphone size={16} aria-hidden="true" />
          <span><strong>Follow device setting</strong><small>Automatically use your phone or computer’s light or dark mode.</small></span>
          <span className="system-theme-status">System</span>
        </button>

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

      <section className="personalize-settings" aria-labelledby="personalize-title">
        <div className="personalize-heading">
          <div>
            <h3 id="personalize-title">Personalize</h3>
            <p>Choose an accent color and a background photo from your device.</p>
          </div>
        </div>

        <div className="personalize-color-row">
          <div className="personalize-field-copy">
            <strong>Accent color</strong>
            <span>Used for buttons, highlights, and active states.</span>
          </div>
          <label className="accent-color-picker" aria-label="Choose a custom accent color">
            <input type="color" value={accentColor} onChange={(event) => onChangeAccentColor(event.target.value)} />
            <span>Custom</span>
          </label>
        </div>
        <div className="accent-swatches" aria-label="Accent color presets">
          {ACCENT_PRESETS.map((color) => (
            <button
              key={color}
              type="button"
              className={`accent-swatch ${accentColor.toLowerCase() === color ? 'is-selected' : ''}`}
              style={{ '--swatch-color': color }}
              onClick={() => onChangeAccentColor(color)}
              aria-label={`Set accent color to ${color}`}
              aria-pressed={accentColor.toLowerCase() === color}
            />
          ))}
        </div>

        <div className="personalize-wallpaper-row">
          <div className="wallpaper-preview" aria-hidden="true">
            {wallpaper ? <img src={wallpaper} alt="" /> : <span><ImagePlus size={19} /></span>}
          </div>
          <div className="personalize-field-copy wallpaper-copy">
            <strong>Background photo</strong>
            <span>{wallpaper ? 'Your photo is applied behind the planner.' : 'Use a photo from your phone or computer.'}</span>
          </div>
          <label className="wallpaper-upload-button">
            <ImagePlus size={15} />
            <span>{wallpaper ? 'Change photo' : 'Choose photo'}</span>
            <input type="file" accept="image/*" onChange={handleWallpaperUpload} aria-label="Choose a background photo from your device" />
          </label>
          {wallpaper && (
            <button type="button" className="wallpaper-remove-button" onClick={() => { onChangeWallpaper(''); setWallpaperMessage('Photo background removed.') }} aria-label="Remove background photo">
              <Trash2 size={15} />
            </button>
          )}
        </div>
        {wallpaperMessage && <p className="wallpaper-status" role="status">{wallpaperMessage}</p>}
        <button
          type="button"
          className="reset-personalization-button"
          onClick={() => {
            onResetPersonalization()
            setWallpaperMessage('Default purple colors and background restored.')
          }}
        >
          <RotateCcw size={14} />
          <span>Reset colors and background</span>
        </button>
      </section>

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

      {accountEmail && (
        <>
          <div className="settings-divider" />
          <section className="account-settings-card" aria-label="Dayflow account">
            <div className="account-settings-copy">
              <strong>Signed in</strong>
              <span>{accountEmail}</span>
              <small className={`account-sync-status is-${accountSyncStatus}`}>
                {accountSyncStatus === 'saving' ? 'Syncing your changes…' : accountSyncStatus === 'error' ? 'Could not sync. Check your connection.' : 'Your tasks and settings sync to your account.'}
              </small>
            </div>
            <button type="button" className="secondary-btn" onClick={onSignOut}>
              <LogOut size={15} />
              <span>Sign out</span>
            </button>
            <button type="button" className="secondary-btn account-delete-button" onClick={handleDeleteAccount} disabled={deleteAccountBusy}>
              <Trash2 size={15} />
              <span>{deleteAccountBusy ? 'Deleting…' : 'Delete account'}</span>
            </button>
            {accountMessage && <small className="account-delete-message" role="alert">{accountMessage}</small>}
          </section>
        </>
      )}
    </ProjectSection>
  )
}
