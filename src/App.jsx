import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import StatCard from './components/StatCard'
import ProjectSection from './components/ProjectSection'
import TaskItem from './components/TaskItem'
import QuickAddBar from './components/QuickAddBar'
import ProjectDrawer from './components/ProjectDrawer'
import NewProjectModal from './components/NewProjectModal'
import CalendarView from './components/CalendarView'
import FocusTimer from './components/FocusTimer'
import MyDayMiniWindow from './components/MyDayMiniWindow'
import WeeklyInsights from './components/WeeklyInsights'
import { playAlarmSound, prepareAlarmAudio, showAppNotification } from './utils/notifications'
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
const WALLPAPER_KEY = 'Dayflow-custom-wallpaper-v1'
const APP_ICON = `${import.meta.env.BASE_URL}dayflow-icon.svg`

function loadWallpaper(storageKey = WALLPAPER_KEY) {
  try {
    return localStorage.getItem(storageKey) || ''
  } catch {
    return ''
  }
}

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

function loadInitialState(storageKey = STORAGE_KEY, wallpaperKey = WALLPAPER_KEY, accountData = null, accountUser = null) {
  const todayKey = getLocalDateKey(0)
  try {
    const raw = accountData ? null : localStorage.getItem(storageKey)
    const parsed = accountData || (raw ? JSON.parse(raw) : null)
    if (parsed) {
      if (Array.isArray(parsed.tasks)) {
        const rolled = applyDailyRollover(parsed.tasks, parsed.lastActiveDate, todayKey)
        const storedTheme = parsed.theme === 'dark' ? 'dark' : 'system'
        const storedGlassy =
          typeof parsed.isGlassy === 'boolean' ? parsed.isGlassy : true
        return {
          tasks: rolled,
          completionDays: parsed.completionDays && typeof parsed.completionDays === 'object' ? parsed.completionDays : {},
          focusMinutesByDate: parsed.focusMinutesByDate && typeof parsed.focusMinutesByDate === 'object' ? parsed.focusMinutesByDate : {},
          wallpaper: typeof parsed.wallpaper === 'string' ? parsed.wallpaper : loadWallpaper(wallpaperKey),
          accentColor: /^#[\da-f]{6}$/i.test(parsed.accentColor || '') ? parsed.accentColor : '#4f46e5',
          userName: !parsed.userName || parsed.userName === 'Johar' ? (accountUser?.user_metadata?.display_name || 'Teni') : parsed.userName,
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
    completionDays: {},
    focusMinutesByDate: {},
    wallpaper: loadWallpaper(wallpaperKey),
    accentColor: '#4f46e5',
    userName: accountUser?.user_metadata?.display_name || 'Teni',
    theme: 'system',
    isGlassy: true,
    todayKey,
  }
}

function App({ accountUser = null, accountData = null, supabaseClient = null, onSignOut = null, onDeleteAccount = null }) {
  const accountStorageKey = accountUser ? `${STORAGE_KEY}:${accountUser.id}` : STORAGE_KEY
  const wallpaperStorageKey = accountUser ? `${WALLPAPER_KEY}:${accountUser.id}` : WALLPAPER_KEY
  const initial = useMemo(
    () => loadInitialState(accountStorageKey, wallpaperStorageKey, accountData, accountUser),
    [accountStorageKey, wallpaperStorageKey, accountData, accountUser]
  )
  const [tasks, setTasks] = useState(initial.tasks)
  const [completionDays, setCompletionDays] = useState(initial.completionDays)
  const [focusMinutesByDate, setFocusMinutesByDate] = useState(initial.focusMinutesByDate)
  const [wallpaper, setWallpaper] = useState(initial.wallpaper)
  const [accentColor, setAccentColor] = useState(initial.accentColor)
  const [userName, setUserName] = useState(initial.userName)
  const [theme, setTheme] = useState(initial.theme)
  const [systemTheme, setSystemTheme] = useState(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'white'
  )
  const [isGlassy, setIsGlassy] = useState(initial.isGlassy)
  const [activeNav, setActiveNav] = useState('home')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statFilter, setStatFilter] = useState(null)
  const [accountSyncStatus, setAccountSyncStatus] = useState('saved')
  const [miniWindow, setMiniWindow] = useState(null)
  const [isMiniFallbackOpen, setIsMiniFallbackOpen] = useState(false)
  const [focusState, setFocusState] = useState(null)
  const notifiedReminderKeys = useRef(new Set())
  const supportsAlwaysOnTop = Boolean(window.documentPictureInPicture?.requestWindow)
  const updateFocusState = useCallback((nextState) => setFocusState(nextState), [])

  const todayKey = getLocalDateKey(0)

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!preference) return undefined
    const updateSystemTheme = (event) => setSystemTheme(event.matches ? 'dark' : 'white')
    setSystemTheme(preference.matches ? 'dark' : 'white')
    preference.addEventListener('change', updateSystemTheme)
    return () => preference.removeEventListener('change', updateSystemTheme)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'system' ? systemTheme : theme)
    document.documentElement.setAttribute('data-glass', String(isGlassy))
    document.documentElement.style.setProperty('--user-accent', accentColor)
    document.documentElement.style.setProperty('--bg-user-wallpaper', wallpaper ? `url("${wallpaper}")` : 'none')
    document.body.setAttribute('data-wallpaper', String(Boolean(wallpaper)))
  }, [theme, systemTheme, isGlassy, accentColor, wallpaper])

  useEffect(() => {
    try {
      localStorage.setItem(
        accountStorageKey,
        JSON.stringify({ tasks, completionDays, focusMinutesByDate, accentColor, userName, theme, isGlassy, wallpaper, lastActiveDate: todayKey })
      )
      localStorage.setItem(wallpaperStorageKey, wallpaper)
    } catch {
      // Ignore storage quota issues
    }
  }, [accountStorageKey, wallpaperStorageKey, tasks, completionDays, focusMinutesByDate, accentColor, userName, theme, isGlassy, wallpaper, todayKey])

  useEffect(() => {
    if (!accountUser || !supabaseClient) return undefined
    setAccountSyncStatus('saving')
    const data = { tasks, completionDays, focusMinutesByDate, accentColor, userName, theme, isGlassy, wallpaper, lastActiveDate: todayKey }
    const timeout = window.setTimeout(async () => {
      const { error } = await supabaseClient
        .from('dayflow_user_data')
        .upsert({ user_id: accountUser.id, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      setAccountSyncStatus(error ? 'error' : 'saved')
    }, 650)
    return () => window.clearTimeout(timeout)
  }, [accountUser, supabaseClient, tasks, completionDays, focusMinutesByDate, accentColor, userName, theme, isGlassy, wallpaper, todayKey])

  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return undefined

    function checkReminders() {
      const now = Date.now()
      tasks.forEach(async (task) => {
        if (!task.reminderEnabled || task.completed) return
        const dateKey = task.dueDate || todayKey
        const time = task.dueTime || '09:00'
        const reminderKey = `${dateKey}T${time}`
        const uniqueKey = `${task.id}:${reminderKey}`
        if (task.reminderSentFor === reminderKey || notifiedReminderKeys.current.has(uniqueKey)) return
        const scheduledAt = new Date(`${dateKey}T${time}:00`).getTime()
        const delay = now - scheduledAt
        if (delay < 0 || delay > 10 * 60 * 1000) return

        notifiedReminderKeys.current.add(uniqueKey)
        const sound = task.reminderSound || 'chime'
        if (sound === 'vibrate') {
          if (document.visibilityState === 'visible' && 'vibrate' in navigator) navigator.vibrate([300, 150, 300])
        } else if (document.visibilityState === 'visible') {
          playAlarmSound(sound, { repeats: 8 })
        }
        const delivered = await showAppNotification(task.title, {
            body: 'This task is scheduled for now.',
            icon: APP_ICON,
            tag: `dayflow-reminder-${task.id}-${reminderKey}`,
            silent: sound === 'vibrate' || document.visibilityState === 'visible',
            vibrate: sound === 'vibrate' ? [300, 150, 300] : undefined,
        })
        if (!delivered) {
          notifiedReminderKeys.current.delete(uniqueKey)
          return
        }
        setTasks((previous) => previous.map((current) =>
          current.id === task.id && current.reminderEnabled
            ? { ...current, reminderSentFor: reminderKey }
            : current
        ))
      })
    }

    checkReminders()
    const interval = window.setInterval(checkReminders, 15000)
    document.addEventListener('visibilitychange', checkReminders)
    window.addEventListener('focus', checkReminders)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', checkReminders)
      window.removeEventListener('focus', checkReminders)
    }
  }, [tasks, todayKey])

  function updateWallpaper(nextWallpaper) {
    try {
      if (nextWallpaper) localStorage.setItem(wallpaperStorageKey, nextWallpaper)
      else localStorage.removeItem(wallpaperStorageKey)
    } catch {
      return false
    }
    setWallpaper(nextWallpaper)
    return true
  }

  function resetPersonalization() {
    setAccentColor('#4f46e5')
    updateWallpaper('')
  }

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
    const task = tasks.find((item) => item.id === taskId)
    if (!task) return
    const nextCompleted = !task.completed
    updateCompletionDay(taskId, nextCompleted)
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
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

  function updateCompletionDay(taskId, completed) {
    setCompletionDays((previous) => {
      const ids = new Set(previous[todayKey] || [])
      if (completed) ids.add(taskId)
      else ids.delete(taskId)
      const next = { ...previous }
      if (ids.size) next[todayKey] = [...ids]
      else delete next[todayKey]
      return next
    })
  }

  function updateTask(taskId, patch) {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...patch } : task))
    )
  }

  async function toggleTaskReminder(taskId, enabled) {
    if (enabled) {
      if (!('Notification' in window)) return false
      prepareAlarmAudio()
      let permission = Notification.permission
      if (permission === 'default') {
        try {
          permission = await Notification.requestPermission()
        } catch {
          return false
        }
      }
      if (permission !== 'granted') return false
      const task = tasks.find((item) => item.id === taskId)
      updateTask(taskId, {
        reminderEnabled: true,
        dueTime: task?.dueTime || '09:00',
        reminderSound: task?.reminderSound || 'chime',
        reminderSentFor: null,
      })
      return true
    }
    updateTask(taskId, { reminderEnabled: false })
    return true
  }

  function moveToToday(taskId) {
    updateTask(taskId, { dueDate: todayKey })
  }

  function toggleSubtask(taskId, subtaskId) {
    const currentTask = tasks.find((item) => item.id === taskId)
    if (!currentTask) return
    const updated = (currentTask.subtasks || []).map((s) =>
      s.id === subtaskId ? { ...s, done: !s.done } : s
    )
    const nextCompleted = updated.length > 0 && updated.every((s) => s.done)
    if (nextCompleted !== currentTask.completed) updateCompletionDay(taskId, nextCompleted)
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        const updatedSubtasks = updated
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
    setCompletionDays({})
    setFocusMinutesByDate({})
    setUserName('Teni')
    setStatFilter(null)
    setSearchQuery('')
  }

  function recordFocusSession({ dateKey, minutes }) {
    setFocusMinutesByDate((previous) => ({
      ...previous,
      [dateKey]: (previous[dateKey] || 0) + minutes,
    }))
  }

  function handleStatClick(id) {
    setStatFilter((prev) => (prev === id ? null : id))
    if (activeNav !== 'home') {
      setActiveNav('home')
    }
  }

  async function handleToggleMiniWindow() {
    if (miniWindow) {
      miniWindow.close()
      setMiniWindow(null)
      return
    }
    if (!supportsAlwaysOnTop) {
      setIsMiniFallbackOpen(true)
      return
    }

    try {
      const nextWindow = await window.documentPictureInPicture.requestWindow({ width: 370, height: 620 })
      const stylesheets = document.querySelectorAll('link[rel="stylesheet"], style')
      stylesheets.forEach((stylesheet) => nextWindow.document.head.append(stylesheet.cloneNode(true)))
      nextWindow.document.title = 'Dayflow · My Day'
      nextWindow.document.body.style.margin = '0'
      nextWindow.document.body.style.minWidth = '0'
      nextWindow.document.body.style.height = '100vh'
      nextWindow.document.body.style.overflow = 'hidden'
      nextWindow.document.body.dataset.wallpaper = document.body.dataset.wallpaper || 'false'
      nextWindow.addEventListener('pagehide', () => setMiniWindow(null), { once: true })
      setMiniWindow(nextWindow)
    } catch {
      setIsMiniFallbackOpen(true)
    }
  }

  useEffect(() => {
    if (!miniWindow || miniWindow.closed) return undefined
    const root = miniWindow.document.documentElement
    root.setAttribute('data-theme', theme === 'system' ? systemTheme : theme)
    root.setAttribute('data-glass', String(isGlassy))
    const computed = window.getComputedStyle(document.documentElement)
    const variables = Array.from(computed)
      .filter((property) => property.startsWith('--'))
      .map((property) => `${property}:${computed.getPropertyValue(property)};`)
      .join('')
    let variableStyle = miniWindow.document.getElementById('dayflow-pip-theme')
    if (!variableStyle) {
      variableStyle = miniWindow.document.createElement('style')
      variableStyle.id = 'dayflow-pip-theme'
      miniWindow.document.head.append(variableStyle)
    }
    variableStyle.textContent = `:root{${variables}}`
    return undefined
  }, [miniWindow, theme, systemTheme, isGlassy, accentColor, wallpaper])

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
            onToggleMiniWindow={handleToggleMiniWindow}
            isMiniWindowOpen={Boolean(miniWindow || isMiniFallbackOpen)}
            supportsAlwaysOnTop={supportsAlwaysOnTop}
          />

          <FocusTimer tasks={tasks} onSessionComplete={recordFocusSession} onStatusChange={updateFocusState} accountId={accountUser?.id} />

          <section className="stats-grid" aria-label="Daily task summary">
            {stats.map((stat) => (
              <StatCard
                key={stat.id}
                id={stat.id}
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

              <WeeklyInsights
                completionDays={completionDays}
                focusMinutesByDate={focusMinutesByDate}
              />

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
              onToggleTask={toggleTaskComplete}
            />
          )}

          {activeNav === 'calendar' && (
            <CalendarView
              projects={visibleTasks}
              onToggleTask={toggleTaskComplete}
              onOpenProject={setSelectedTaskId}
              onMoveToToday={moveToToday}
              onAddTask={createTask}
              onUpdateTask={updateTask}
            />
          )}

          {activeNav === 'help' && <HelpCenterView />}

          {activeNav === 'settings' && (
            <SettingsView
              userName={userName}
              accountEmail={accountUser?.email}
              accountSyncStatus={accountSyncStatus}
              onSignOut={onSignOut}
              onDeleteAccount={onDeleteAccount}
              onChangeUserName={setUserName}
              onResetData={resetDemoData}
              theme={theme}
              onChangeTheme={setTheme}
              isGlassy={isGlassy}
              onToggleGlassy={() => setIsGlassy((prev) => !prev)}
              accentColor={accentColor}
              onChangeAccentColor={setAccentColor}
              wallpaper={wallpaper}
              onChangeWallpaper={updateWallpaper}
              onResetPersonalization={resetPersonalization}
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
        onToggleReminder={toggleTaskReminder}
      />

      <NewProjectModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreate={createTask}
      />
      {miniWindow && !miniWindow.closed && createPortal(
        <MyDayMiniWindow
          tasks={tasks}
          todayKey={todayKey}
          formattedToday={formattedToday}
          onToggleTask={toggleTaskComplete}
          onAddTask={createTask}
          focusState={focusState}
          onClose={() => miniWindow.close()}
          isAlwaysOnTop
        />,
        miniWindow.document.body
      )}
      {isMiniFallbackOpen && (
        <div className="mini-window-backdrop" role="presentation" onClick={() => setIsMiniFallbackOpen(false)}>
          <div onClick={(event) => event.stopPropagation()}>
            <MyDayMiniWindow
              tasks={tasks}
              todayKey={todayKey}
              formattedToday={formattedToday}
              onToggleTask={toggleTaskComplete}
              onAddTask={createTask}
              focusState={focusState}
              onClose={() => setIsMiniFallbackOpen(false)}
              isAlwaysOnTop={false}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default App
