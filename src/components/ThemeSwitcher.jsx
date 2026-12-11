import { Moon, Sparkles, Sun, Smartphone } from 'lucide-react'

export const BASE_THEMES = [
  { id: 'white', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'system', label: 'System', Icon: Smartphone },
]

function ThemeSwitcher({ theme, onChangeTheme, isGlassy, onToggleGlassy }) {
  return (
    <div className="theme-controls" role="group" aria-label="Appearance controls">
      <div className="theme-switcher">
        {BASE_THEMES.map(({ id, label, Icon }) => {
          const isActive = theme === id
          return (
            <button
              key={id}
              type="button"
              className={`theme-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeTheme(id)}
              aria-pressed={isActive}
              title={`${label} mode`}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        className={`glass-toggle-pill ${isGlassy ? 'is-active' : ''}`}
        onClick={onToggleGlassy}
        aria-pressed={isGlassy}
        title="Toggle frosted glass effect"
      >
        <Sparkles size={13} aria-hidden="true" />
        <span>Glassy</span>
      </button>
    </div>
  )
}

export default ThemeSwitcher
