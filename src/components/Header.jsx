import { Menu, Pin, Plus, Search } from 'lucide-react'
import ThemeSwitcher from './ThemeSwitcher'

function Header({
  userName,
  onMenuClick,
  onOpenNewModal,
  searchQuery,
  onSearchChange,
  theme,
  onChangeTheme,
  isGlassy,
  onToggleGlassy,
  onToggleMiniWindow,
  isMiniWindowOpen,
  supportsAlwaysOnTop,
}) {
  const hour = new Date().getHours()
  let greeting = 'Good evening'
  if (hour < 12) {
    greeting = 'Good morning'
  } else if (hour < 18) {
    greeting = 'Good afternoon'
  }

  return (
    <header className="main-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="greeting">
            {greeting}, {userName}!
          </h1>
          <p className="greeting-subtitle">Let&apos;s make today productive!</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className={`mini-window-trigger ${isMiniWindowOpen ? 'is-active' : ''}`}
          onClick={onToggleMiniWindow}
          aria-pressed={isMiniWindowOpen}
          title={supportsAlwaysOnTop ? 'Open My Day in an always-on-top window' : 'Open My Day mini view'}
        >
          <Pin size={15} aria-hidden="true" />
          <span>{supportsAlwaysOnTop ? (isMiniWindowOpen ? 'On top' : 'Keep on top') : 'My Day'}</span>
        </button>
        <ThemeSwitcher
          theme={theme}
          onChangeTheme={onChangeTheme}
          isGlassy={isGlassy}
          onToggleGlassy={onToggleGlassy}
        />

        <div className="header-search">
          <Search size={15} className="header-search-icon" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="header-search-input"
          />
        </div>

        <button type="button" className="primary-pill-btn" onClick={onOpenNewModal}>
          <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>
    </header>
  )
}

export default Header
