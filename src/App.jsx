import { useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import StatCard from './components/StatCard'
import ProjectSection from './components/ProjectSection'
import TaskItem from './components/TaskItem'
import QuickAddBar from './components/QuickAddBar'
import ProjectDrawer from './components/ProjectDrawer'
import NewProjectModal from './components/NewProjectModal'
import CalendarView from './components/CalendarView'
import {
  MyTasksView,
  ProjectsGridView,
  HelpCenterView,
  SettingsView,
} from './components/SecondaryViews'
import { StatCheck3D, StatClock3D, StatFlame3D, StatRocket3D } from './components/Icons'
import { createInitialTasks } from './data/initialProjects'
import {
  getLocalDateKey,
  isOverdueDate,
  isTodayOrOverdue,
  isUpcomingDate,
  isWeekday,
} from './utils/dates'
import './App.css'

const STORAGE_KEY = 'Dayflow-daily-todos-v1'

function applyDailyRollover(tasks, lastActiveDate, todayKey) {
  if (!lastActiveDate || lastActiveDate === todayKey) return tasks

  return tasks.map((task) => {
    const shouldResetDaily =
      task.repeat === 'daily' || (task.repeat === 'weekdays' && isWeekday(todayKey))
    if (shouldResetDaily && task.completed) {
      return {
        ...task,
        completed: false,
        dueDate: todayKey,
        subtasks: (task.subtasks || []).map((s) => ({ ...s, done: false })),
      }
    }
    return task
  })
}

function loadInitialState() {
  const todayKey = getLocalDateKey(0)
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed.tasks)) {
        const rolled = applyDailyRollover(parsed.tasks, parsed.lastActiveDate, todayKey)
        const storedTheme = parsed.theme === 'dark' ? 'dark' : 'white'
        const storedGlassy =
          typeof parsed.isGlassy === 'boolean' ? parsed.isGlassy : true
        return {
          tasks: rolled,
          userName: parsed.userName || 'Johar',
          theme: storedTheme,
          isGlassy: storedGlassy,
          todayKey,
        }
      }
    }
  } catch {
    // Ignore storage errors and fall back to defaults
  }
  return {
    tasks: createInitialTasks(),
    userName: 'Johar',
    theme: 'white',
    isGlassy: true,
    todayKey,
  }
}

function App() {
  const initial = useMemo(() => loadInitialState(), [])
  const [tasks, setTasks] = useState(initial.tasks)
  const [userName, setUserName] = useState(initial.userName)
  const [theme, setTheme] = useState(initial.theme)
  const [isGlassy, setIsGlassy] = useState(initial.isGlassy)
  const [activeNav, setActiveNav] = useState('home')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statFilter, setStatFilter] = useState(null)

  const todayKey = getLocalDateKey(0)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('data-glass', String(isGlassy))
  }, [theme, isGlassy])

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tasks, userName, theme, isGlassy, lastActiveDate: todayKey })
      )
    } catch {
      // Ignore storage quota issues
    }
  }, [tasks, userName, theme, isGlassy, todayKey])

  const formattedToday = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  )

  const startedTasks = useMemo(
    () => tasks.filter((t) => t.started && !t.completed),
    [tasks]
  )

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  )

  // Filter tasks by search query and optional stat pill filter
  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks.filter((task) => {
      if (q) {
        const hay = `${task.title} ${task.category || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (statFilter === 'overdue') return !task.completed && isOverdueDate(task.dueDate)
      if (statFilter === 'completed') return task.completed
      if (statFilter === 'pending') return !task.completed
      if (statFilter === 'today') return !task.completed && task.dueDate === todayKey
      return true
    })
  }, [tasks, searchQuery, statFilter, todayKey])

  const todayTasks = visibleTasks
    .filter((t) => !t.completed && isTodayOrOverdue(t.dueDate))
    .sort((a, b) => (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99'))

  const upcomingTasks = visibleTasks
    .filter((t) => !t.completed && isUpcomingDate(t.dueDate))
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))

  const completedTasks = visibleTasks.filter((t) => t.completed)

  // Live daily stats
  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = tasks.filter((t) => !t.completed).length
  const overdueCount = tasks.filter((t) => !t.completed && isOverdueDate(t.dueDate)).length
  const dueTodayCount = tasks.filter((t) => !t.completed && t.dueDate === todayKey).length

  const stats = [
    { id: 'completed', value: completedCount, label: 'Completed', icon: StatCheck3D },
    { id: 'pending', value: pendingCount, label: 'Pending', icon: StatClock3D },
    { id: 'overdue', value: overdueCount, label: 'Overdue', icon: StatFlame3D },
    { id: 'today', value: dueTodayCount, label: 'Due Today', icon: StatRocket3D },
  ]

  function toggleTaskComplete(taskId) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        const nextCompleted = !task.completed
        return {
          ...task,
          completed: nextCompleted,
          subtasks: nextCompleted
            ? (task.subtasks || []).map((s) => ({ ...s, done: true }))
            : task.subtasks || [],
        }
      })
    )
  }

  function updateTask(taskId, patch) {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...patch } : task))
    )
  }

  function moveToToday(taskId) {
    updateTask(taskId, { dueDate: todayKey })
  }

  function toggleSubtask(taskId, subtaskId) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        const updatedSubtasks = (task.subtasks || []).map((s) =>
          s.id === subtaskId ? { ...s, done: !s.done } : s
        )
        const allDone =
          updatedSubtasks.length > 0 && updatedSubtasks.every((s) => s.done)
        return {
          ...task,
          subtasks: updatedSubtasks,
          completed: allDone,
        }
      })
    )
  }

  function addSubtask(taskId, title) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        return {
          ...task,
          completed: false,
          subtasks: [
            ...(task.subtasks || []),
            { id: `st-${Date.now()}`, title, done: false },
          ],
        }
      })
    )
  }

  function deleteSubtask(taskId, subtaskId) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        return {
          ...task,
          subtasks: (task.subtasks || []).filter((s) => s.id !== subtaskId),
        }
      })
    )
  }

  function toggleStarted(taskId) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, started: !task.started } : task
      )
    )
  }

  function createTask(newTask) {
    setTasks((prev) => [newTask, ...prev])
  }

  function deleteTask(taskId) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null)
    }
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed))
  }

  function resetDemoData() {
    setTasks(createInitialTasks())
    setUserName('Johar')
    setStatFilter(null)
    setSearchQuery('')
  }

  function handleStatClick(id) {
    setStatFilter((prev) => (prev === id ? null : id))
    if (activeNav !== 'home') {
      setActiveNav('home')
    }
  }

  return (
    <div className="app">
      {isSidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close menu"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        activeItem={activeNav}
        onSelect={(item) => {
          setActiveNav(item)
          setStatFilter(null)
        }}
        startedProjects={startedTasks}
        selectedProjectId={selectedTaskId}
        onSelectProject={(id) => setSelectedTaskId(id)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      <main className="main-content">
        <div className="main-container">
          <Header
            userName={userName}
            onMenuClick={() => setIsSidebarOpen(true)}
            onOpenNewModal={() => setIsNewModalOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            theme={theme}
            onChangeTheme={setTheme}
            isGlassy={isGlassy}
            onToggleGlassy={() => setIsGlassy((prev) => !prev)}
          />

          <section className="stats-grid" aria-label="Daily task summary">
            {stats.map((stat) => (
              <StatCard
                key={stat.id}
                icon={stat.icon}
                value={stat.value}
                label={stat.label}
                isActive={statFilter === stat.id}
                onClick={() => handleStatClick(stat.id)}
              />
            ))}
          </section>

          {activeNav === 'home' && (
            <div className="home-stack">
              {statFilter && (
                <div className="active-filter-banner">
                  <span>
                    Showing <strong>{statFilter}</strong> tasks
                  </span>
                  <button
                    type="button"
                    className="clear-filter-btn"
                    onClick={() => setStatFilter(null)}
                  >
                    Clear filter
                  </button>
                </div>
              )}

              {(todayTasks.length > 0 ||
                !statFilter ||
                statFilter === 'today' ||
                statFilter === 'pending' ||
                statFilter === 'overdue') && (
                <ProjectSection
                  title="Today's tasks"
                  count={todayTasks.length}
                  subtitle={formattedToday}
                  variant="elevated"
                >
                  <QuickAddBar onQuickAdd={createTask} />

                  {todayTasks.length === 0 ? (
                    <p className="empty-hint">
                      Nothing left on today&apos;s list! Add a task above or enjoy your free time.
                    </p>
                  ) : (
                    <div className="task-list">
                      {todayTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          project={task}
                          onToggle={toggleTaskComplete}
                          onOpen={setSelectedTaskId}
                          onMoveToToday={moveToToday}
                          isSelected={selectedTaskId === task.id}
                        />
                      ))}
                    </div>
                  )}
                </ProjectSection>
              )}

              {upcomingTasks.length > 0 && (
                <ProjectSection
                  title="Upcoming tasks"
                  count={upcomingTasks.length}
                  subtitle="For tomorrow and next week."
                  variant="flat"
                >
                  <div className="task-list">
                    {upcomingTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        project={task}
                        onToggle={toggleTaskComplete}
                        onOpen={setSelectedTaskId}
                        onMoveToToday={moveToToday}
                        isSelected={selectedTaskId === task.id}
                      />
                    ))}
                  </div>
                </ProjectSection>
              )}

              {completedTasks.length > 0 && (
                <ProjectSection
                  title="Completed tasks"
                  count={completedTasks.length}
                  variant="muted"
                  action={
                    <button
                      type="button"
                      className="clear-completed-btn"
                      onClick={clearCompleted}
                    >
                      Clear completed
                    </button>
                  }
                >
                  <div className="task-list">
                    {completedTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        project={task}
                        onToggle={toggleTaskComplete}
                        onOpen={setSelectedTaskId}
                        isSelected={selectedTaskId === task.id}
                      />
                    ))}
                  </div>
                </ProjectSection>
              )}
            </div>
          )}

          {activeNav === 'my-tasks' && (
            <MyTasksView
              projects={visibleTasks}
              onToggleTask={toggleTaskComplete}
              onOpenProject={setSelectedTaskId}
              onMoveToToday={moveToToday}
              onQuickAdd={createTask}
            />
          )}

          {activeNav === 'projects' && (
            <ProjectsGridView
              projects={visibleTasks}
              onOpenProject={setSelectedTaskId}
            />
          )}

          {activeNav === 'calendar' && (
            <CalendarView
              projects={visibleTasks}
              onToggleTask={toggleTaskComplete}
              onOpenProject={setSelectedTaskId}
              onMoveToToday={moveToToday}
              onAddTask={createTask}
            />
          )}

          {activeNav === 'help' && <HelpCenterView />}

          {activeNav === 'settings' && (
            <SettingsView
              userName={userName}
              onChangeUserName={setUserName}
              onResetData={resetDemoData}
              theme={theme}
              onChangeTheme={setTheme}
              isGlassy={isGlassy}
              onToggleGlassy={() => setIsGlassy((prev) => !prev)}
            />
          )}
        </div>
      </main>

      <ProjectDrawer
        project={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        onUpdateProject={updateTask}
        onToggleSubtask={toggleSubtask}
        onAddSubtask={addSubtask}
        onDeleteSubtask={deleteSubtask}
        onToggleProjectComplete={toggleTaskComplete}
        onToggleStarted={toggleStarted}
        onDeleteProject={deleteTask}
      />

      <NewProjectModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreate={createTask}
      />
    </div>
  )
}

export default App
