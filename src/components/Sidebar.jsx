import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import {
  DayflowBrandLogo,
  IconCube3D,
  IconBolt3D,
  IconBriefcase3D,
  IconCalendar3D,
  IconFolder3D,
  IconUmbrella3D,
  IconGear3D,
} from './Icons'

const MAIN_MENU = [
  { id: 'home', label: 'Home', Icon: IconCube3D },
  { id: 'my-tasks', label: 'My Tasks', Icon: IconBolt3D },
  { id: 'projects', label: 'Projects', Icon: IconBriefcase3D },
  { id: 'calendar', label: 'Calendar', Icon: IconCalendar3D },
]

const OTHER_MENU = [
  { id: 'help', label: 'Help Center', Icon: IconUmbrella3D },
  { id: 'settings', label: 'Settings', Icon: IconGear3D },
]

function Sidebar({
  activeItem,
  onSelect,
  startedProjects,
  selectedProjectId,
  onSelectProject,
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
}) {
  function handleNavClick(id) {
    onSelect(id)
    onClose()
  }

  function handleStartedClick(projectId) {
    onSelectProject(projectId)
    onClose()
  }

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        <button
          type="button"
          className="brand"
          onClick={() => handleNavClick('home')}
          title="Dayflow Home"
        >
          <span className="brand-logo">
            <DayflowBrandLogo />
          </span>
          {!isCollapsed && <span className="brand-name">Dayflow</span>}
        </button>

        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Main menu">
        {!isCollapsed && <p className="nav-section-label">Main Menu</p>}
        <ul className="nav-list">
          {MAIN_MENU.map(({ id, label, Icon }) => {
            const isActive = activeItem === id
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(id)}
                  title={isCollapsed ? label : undefined}
                >
                  <span className="nav-icon-wrap">
                    <Icon size={18} />
                  </span>
                  {!isCollapsed && <span className="nav-label">{label}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="sidebar-section">
        {!isCollapsed && <p className="nav-section-label">Started</p>}
        <ul className="started-list">
          {startedProjects.map((project) => {
            const isSelected = selectedProjectId === project.id
            return (
              <li key={project.id}>
                <button
                  type="button"
                  className={`started-item ${isSelected ? 'active' : ''}`}
                  onClick={() => handleStartedClick(project.id)}
                  title={project.title}
                >
                  <span className="nav-icon-wrap">
                    <IconFolder3D size={17} />
                  </span>
                  {!isCollapsed && <span className="started-name">{project.title}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="sidebar-section sidebar-other">
        {!isCollapsed && <p className="nav-section-label">Other</p>}
        <ul className="nav-list">
          {OTHER_MENU.map(({ id, label, Icon }) => {
            const isActive = activeItem === id
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(id)}
                  title={isCollapsed ? label : undefined}
                >
                  <span className="nav-icon-wrap">
                    <Icon size={18} />
                  </span>
                  {!isCollapsed && <span className="nav-label">{label}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}

export default Sidebar
