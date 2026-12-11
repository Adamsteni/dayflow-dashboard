import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Play, RotateCcw, Square, Timer } from 'lucide-react'
import { toDateKey } from '../utils/dates'
import { showAppNotification } from '../utils/notifications'

const SESSION_KEY = 'Dayflow-focus-session-v2'
const SETTINGS_KEY = 'Dayflow-focus-settings-v1'
const APP_ICON = `${import.meta.env.BASE_URL}dayflow-icon.svg`
const DEFAULT_SESSION_MINUTES = 80
const DEFAULT_BREAK_EVERY = 30
const DEFAULT_BREAK_MINUTES = 5

function loadSavedSession(storageKey = SESSION_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (saved && Number.isFinite(saved.startedAt)) return saved
  } catch {
    // Start a fresh session if saved state is unavailable.
  }
  return null
}

function loadSavedSettings(storageKey = SETTINGS_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (saved) return saved
  } catch {
    // Use the default focus setup if saved settings are unavailable.
  }
  return {}
}

function getBreakCount(minutes, every) {
  return Math.max(0, Math.ceil(minutes / every) - 1)
}

function getSessionStatus(session, now) {
  if (!session) return null
  let elapsed = Math.max(0, (now - session.startedAt) / 1000)
  let focusRemaining = session.durationMinutes * 60
  let breaksTaken = 0

  while (focusRemaining > 0) {
    const focusChunk = Math.min(session.breakEveryMinutes * 60, focusRemaining)
    if (elapsed < focusChunk) {
      return {
        phase: 'focus',
        secondsLeft: Math.ceil(focusChunk - elapsed),
        breaksTaken,
        breaksTotal: session.skipBreaks ? 0 : getBreakCount(session.durationMinutes, session.breakEveryMinutes),
      }
    }
    elapsed -= focusChunk
    focusRemaining -= focusChunk

    if (focusRemaining > 0 && !session.skipBreaks) {
      if (elapsed < session.breakMinutes * 60) {
        return {
          phase: 'break',
          secondsLeft: Math.ceil(session.breakMinutes * 60 - elapsed),
          breaksTaken,
          breaksTotal: getBreakCount(session.durationMinutes, session.breakEveryMinutes),
        }
      }
      elapsed -= session.breakMinutes * 60
      breaksTaken += 1
    }
  }

  return { phase: 'complete', secondsLeft: 0, breaksTaken, breaksTotal: breaksTaken }
}

function FocusTimer({ tasks, onSessionComplete, onStatusChange, accountId = null }) {
  const sessionStorageKey = accountId ? `${SESSION_KEY}:${accountId}` : SESSION_KEY
  const settingsStorageKey = accountId ? `${SETTINGS_KEY}:${accountId}` : SETTINGS_KEY
  const [savedSettings] = useState(() => loadSavedSettings(settingsStorageKey))
  const [duration, setDuration] = useState(() => String(savedSettings.duration || DEFAULT_SESSION_MINUTES))
  const [breakEvery, setBreakEvery] = useState(() => String(savedSettings.breakEvery || DEFAULT_BREAK_EVERY))
  const [breakDuration, setBreakDuration] = useState(() => String(savedSettings.breakDuration || DEFAULT_BREAK_MINUTES))
  const [skipBreaks, setSkipBreaks] = useState(() => Boolean(savedSettings.skipBreaks))
  const [focusGoal, setFocusGoal] = useState(() => savedSettings.focusGoal || '')
  const [taskId, setTaskId] = useState(() => savedSettings.taskId || '')
  const [session, setSession] = useState(() => loadSavedSession(sessionStorageKey))
  const [now, setNow] = useState(Date.now())
  const lastPhaseRef = useRef(null)

  useEffect(() => {
    try {
      if (session) localStorage.setItem(sessionStorageKey, JSON.stringify(session))
      else localStorage.removeItem(sessionStorageKey)
    } catch {
      // Keep the timer usable if browser storage is unavailable.
    }
  }, [session, sessionStorageKey])

  useEffect(() => {
    try {
      localStorage.setItem(settingsStorageKey, JSON.stringify({ duration, breakEvery, breakDuration, skipBreaks, focusGoal, taskId }))
    } catch {
      // The setup controls remain available if browser storage is unavailable.
    }
  }, [duration, breakEvery, breakDuration, skipBreaks, focusGoal, taskId, settingsStorageKey])

  useEffect(() => {
    if (!session) return undefined
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('focus', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('focus', tick)
    }
  }, [session])

  const status = useMemo(() => getSessionStatus(session, now), [session, now])
  const activeTasks = tasks.filter((task) => !task.completed)
  const selectedTask = activeTasks.find((task) => task.id === taskId)
  const durationMinutes = Math.max(1, Math.min(1440, Number(duration) || DEFAULT_SESSION_MINUTES))
  const breakEveryMinutes = Math.max(1, Math.min(120, Number(breakEvery) || DEFAULT_BREAK_EVERY))
  const breakMinutes = Math.max(1, Math.min(30, Number(breakDuration) || DEFAULT_BREAK_MINUTES))
  const plannedBreaks = skipBreaks ? 0 : getBreakCount(durationMinutes, breakEveryMinutes)

  useEffect(() => {
    if (!status || status.phase === lastPhaseRef.current) return
    const previousPhase = lastPhaseRef.current
    lastPhaseRef.current = status.phase
    if (!previousPhase || document.visibilityState !== 'hidden' || !('Notification' in window)) return
    if (Notification.permission === 'granted') {
      const title = status.phase === 'break'
        ? 'Time for a break'
        : status.phase === 'complete'
          ? 'Focus session complete'
          : 'Break is over'
      const body = status.phase === 'break'
        ? `Take ${session.breakMinutes} minutes to rest.`
        : status.phase === 'complete'
          ? 'Your focus session is finished.'
          : 'Ready to focus again?'
      showAppNotification(title, { body, icon: APP_ICON })
    }
  }, [status, session])

  useEffect(() => {
    if (!session || status?.phase !== 'complete' || session.historyRecorded) return
    const breaks = session.skipBreaks ? 0 : getBreakCount(session.durationMinutes, session.breakEveryMinutes)
    const completedAt = session.startedAt + (session.durationMinutes + breaks * session.breakMinutes) * 60_000
    onSessionComplete({ dateKey: toDateKey(new Date(completedAt)), minutes: session.durationMinutes })
    setSession((current) => current?.startedAt === session.startedAt
      ? { ...current, historyRecorded: true }
      : current)
  }, [status?.phase, session, onSessionComplete])

  function startSession() {
    const nextSession = {
      startedAt: Date.now(),
      durationMinutes,
      breakEveryMinutes,
      breakMinutes,
      skipBreaks,
      focusGoal: focusGoal.trim(),
      taskTitle: selectedTask?.title || '',
    }
    setNow(Date.now())
    lastPhaseRef.current = 'focus'
    setSession(nextSession)

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {})
    }
  }

  function endSession() {
    setSession(null)
    lastPhaseRef.current = null
  }

  function startAnotherSession() {
    if (session) {
      setNow(Date.now())
      lastPhaseRef.current = 'focus'
      setSession({ ...session, startedAt: Date.now() })
      return
    }
    startSession()
  }

  const timeText = status
    ? `${String(Math.floor(status.secondsLeft / 60)).padStart(2, '0')}:${String(status.secondsLeft % 60).padStart(2, '0')}`
    : ''

  useEffect(() => {
    onStatusChange?.(status ? {
      status,
      focusGoal: session?.focusGoal || '',
      taskTitle: session?.taskTitle || '',
    } : null)
  }, [status, session, onStatusChange])

  return (
    <section className={`focus-timer ${status?.phase === 'break' ? 'is-break' : ''} ${status && status.phase !== 'complete' ? 'is-running' : ''}`} aria-label="Focus session">
      {status ? (
        <div className="focus-active-layout">
          <div className="focus-active-info">
            <span className={`focus-timer-icon ${status.phase === 'break' ? 'is-break' : ''}`}><Timer size={19} /></span>
            <div className="focus-timer-copy">
              <strong>{status.phase === 'break' ? 'Break time' : status.phase === 'complete' ? 'Session complete' : 'Focus session'}</strong>
              <span>{status.phase === 'break' ? `Break ${status.breaksTaken + 1} of ${status.breaksTotal}` : session.focusGoal || session.taskTitle || (status.phase === 'complete' ? 'Nice work. Take a moment to reset.' : 'Stay with your current task.')}</span>
            </div>
          </div>
          <div className="focus-active-controls">
            <span className="focus-timer-clock" aria-live="polite">{timeText}</span>
            {status.phase === 'complete' ? (
              <button type="button" className="focus-timer-button" onClick={startAnotherSession}><RotateCcw size={15} /><span>New session</span></button>
            ) : (
              <button type="button" className="focus-timer-button is-secondary" onClick={endSession}><Square size={14} fill="currentColor" /><span>End session</span></button>
            )}
          </div>
        </div>
      ) : (
        <div className="focus-setup">
          <div className="focus-setup-header">
            <div className="focus-title-area">
              <span className="focus-timer-icon"><Timer size={19} /></span>
              <div className="focus-timer-copy">
                <strong>Focus session</strong>
                <span>Make some space for deep work</span>
              </div>
            </div>
            <label className="focus-session-length">
              <span>SESSION LENGTH</span>
              <span className="focus-session-length-control">
                <input type="number" min="1" max="1440" value={duration} onChange={(event) => setDuration(event.target.value)} onBlur={() => { if (!duration || Number(duration) < 1 || Number(duration) > 1440) setDuration(String(durationMinutes)) }} aria-label="Focus session length in minutes" />
                <span>mins</span>
              </span>
            </label>
          </div>

          <div className="focus-plan-row">
            <div className="focus-break-summary">
              <span className="focus-break-count">{skipBreaks ? 'No breaks' : `${plannedBreaks} ${plannedBreaks === 1 ? 'break' : 'breaks'}`}</span>
              <span>{skipBreaks ? 'Breaks are turned off' : `${breakMinutes} min break every ${breakEveryMinutes} min`}</span>
            </div>
            <label className="focus-skip-option">
              <input type="checkbox" checked={skipBreaks} onChange={(event) => setSkipBreaks(event.target.checked)} />
              <span>Skip breaks</span>
            </label>
          </div>

          {!skipBreaks && (
            <div className="focus-break-settings">
              <label className="focus-duration-field">
                <span>Break after</span>
                <input type="number" min="1" max="120" value={breakEvery} onChange={(event) => setBreakEvery(event.target.value)} onBlur={() => { if (!breakEvery || Number(breakEvery) < 1 || Number(breakEvery) > 120) setBreakEvery(String(breakEveryMinutes)) }} aria-label="Minutes of focus between breaks" />
                <span>min</span>
              </label>
              <label className="focus-duration-field">
                <span>Break length</span>
                <input type="number" min="1" max="30" value={breakDuration} onChange={(event) => setBreakDuration(event.target.value)} onBlur={() => { if (!breakDuration || Number(breakDuration) < 1 || Number(breakDuration) > 30) setBreakDuration(String(breakMinutes)) }} aria-label="Break length in minutes" />
                <span>min</span>
              </label>
              <input className="focus-inline-goal" type="text" value={focusGoal} onChange={(event) => setFocusGoal(event.target.value)} placeholder="What do you want to focus on?" aria-label="Type your focus goal" />
            </div>
          )}

          {skipBreaks && (
            <div className="focus-goal-row">
              <input className="focus-goal-input" type="text" value={focusGoal} onChange={(event) => setFocusGoal(event.target.value)} placeholder="What do you want to focus on?" aria-label="Type your focus goal" />
            </div>
          )}

          <div className="focus-goal-row focus-task-link-row">
            {activeTasks.length > 0 && (
              <select className="focus-task-select" value={taskId} onChange={(event) => setTaskId(event.target.value)} aria-label="Optionally link a task">
                <option value="">Link a task</option>
                {activeTasks.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}
              </select>
            )}
            <button type="button" className="focus-timer-button" onClick={startSession}>
              <Play size={16} fill="currentColor" />
              <span>Start focus session</span>
            </button>
          </div>

          <div className="focus-footer">
            {('Notification' in window && Notification.permission === 'default')
              ? <span className="focus-notification-note"><Bell size={13} /> Alerts available when you start</span>
              : <span className="focus-notification-note">Your session will stay on track in the background</span>}
          </div>
        </div>
      )}
    </section>
  )
}

export default FocusTimer
