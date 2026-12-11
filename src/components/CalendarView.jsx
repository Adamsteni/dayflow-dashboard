import { useEffect, useMemo, useRef, useState } from 'react'
import TimeField from './TimeField'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import ProjectSection from './ProjectSection'
import TaskItem from './TaskItem'
import { inferTaskBadge } from './Icons'
import {
  formatRelativeDueDate,
  formatSelectedDayHeading,
  getLocalDateKey,
  getMonthGridDays,
  isOverdueDate,
  parseDateKey,
} from '../utils/dates'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const YEARS = Array.from({ length: 101 }, (_, i) => 1970 + i)
const WHEEL_ITEM_HEIGHT = 40

function ScrollWheelColumn({ items, selectedValue, onSelect, label, isFocused }) {
  const listRef = useRef(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const idx = items.indexOf(selectedValue)
    if (idx >= 0 && !initializedRef.current) {
      el.scrollTop = idx * WHEEL_ITEM_HEIGHT
      initializedRef.current = true
    }
  }, [items, selectedValue])

  function handleScroll() {
    const el = listRef.current
    if (!el || !initializedRef.current) return
    const idx = Math.max(
      0,
      Math.min(items.length - 1, Math.round(el.scrollTop / WHEEL_ITEM_HEIGHT))
    )
    const nextVal = items[idx]
    if (nextVal !== undefined && nextVal !== selectedValue) {
      onSelect(nextVal)
    }
  }

  function handleItemClick(item, idx) {
    const el = listRef.current
    if (el) {
      el.scrollTo({ top: idx * WHEEL_ITEM_HEIGHT, behavior: 'smooth' })
    }
    onSelect(item)
  }

  return (
    <div className={`wheel-column ${isFocused ? 'is-focused' : ''}`}>
      <p className="wheel-column-label">{label}</p>
      <div className="wheel-viewport">
        <div className="wheel-center-band" aria-hidden="true" />
        <div
          ref={listRef}
          className="wheel-scroll-list"
          onScroll={handleScroll}
          role="listbox"
          aria-label={label}
        >
          <div className="wheel-spacer" aria-hidden="true" />
          {items.map((item, idx) => {
            const isSelected = item === selectedValue
            return (
              <button
                key={item}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`wheel-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() => handleItemClick(item, idx)}
              >
                {item}
              </button>
            )
          })}
          <div className="wheel-spacer" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

function CalendarView({
  projects,
  onToggleTask,
  onOpenProject,
  onMoveToToday,
  onAddTask,
  onUpdateTask,
}) {
  const todayKey = getLocalDateKey(0)
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [viewCursor, setViewCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerFocus, setPickerFocus] = useState('month')
  const [quickTitle, setQuickTitle] = useState('')
  const [quickTime, setQuickTime] = useState('09:00')
  const [dropDate, setDropDate] = useState(null)

  const cells = useMemo(
    () => getMonthGridDays(viewCursor.year, viewCursor.month),
    [viewCursor.year, viewCursor.month]
  )

  const tasksByDate = useMemo(() => {
    const map = {}
    for (const task of projects) {
      const key = task.dueDate || todayKey
      if (!map[key]) map[key] = []
      map[key].push(task)
    }
    return map
  }, [projects, todayKey])

  const selectedDayTasks = useMemo(() => {
    const list = tasksByDate[selectedDate] || []
    return [...list].sort((a, b) =>
      (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99')
    )
  }, [tasksByDate, selectedDate])

  function shiftMonth(delta) {
    setViewCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  function shiftYear(delta) {
    setViewCursor((prev) => {
      const nextYear = Math.max(1970, Math.min(2070, prev.year + delta))
      return { ...prev, year: nextYear }
    })
  }

  function togglePicker(target) {
    if (pickerOpen && pickerFocus === target) {
      setPickerOpen(false)
    } else {
      setPickerFocus(target)
      setPickerOpen(true)
    }
  }

  function handleSelectDay(cell) {
    setSelectedDate(cell.key)
    if (!cell.inCurrentMonth) {
      const parsed = parseDateKey(cell.key)
      setViewCursor({ year: parsed.getFullYear(), month: parsed.getMonth() })
    }
  }

  function handleDropTask(event, dateKey) {
    event.preventDefault()
    const taskId = event.dataTransfer.getData('text/plain')
    if (!taskId) return
    onUpdateTask(taskId, { dueDate: dateKey })
    setSelectedDate(dateKey)
    setDropDate(null)
  }

  function handleJumpToday() {
    const now = new Date()
    setSelectedDate(todayKey)
    setViewCursor({ year: now.getFullYear(), month: now.getMonth() })
    setPickerOpen(false)
  }

  function handleQuickAddForDay(e) {
    e.preventDefault()
    const trimmed = quickTitle.trim()
    if (!trimmed) return

    onAddTask({
      id: `todo-${Date.now()}`,
      title: trimmed,
      category: 'Personal',
      orb: inferTaskBadge(trimmed),
      dueDate: selectedDate,
      dueTime: quickTime,
      repeat: 'none',
      priority: 'medium',
      completed: false,
      started: false,
      subtasks: [],
    })

    setQuickTitle('')
    setQuickTime('09:00')
  }

  const relativeLabel = formatRelativeDueDate(selectedDate, todayKey)
  const showTodayJump =
    selectedDate !== todayKey ||
    viewCursor.year !== new Date().getFullYear() ||
    viewCursor.month !== new Date().getMonth()

  const monthTriggerTitle = (
    <div className="calendar-title-triggers">
      <button
        type="button"
        className={`calendar-picker-trigger ${
          pickerOpen && pickerFocus === 'month' ? 'is-open' : ''
        }`}
        onClick={() => togglePicker('month')}
        onWheel={(e) => {
          e.preventDefault()
          shiftMonth(e.deltaY > 0 ? 1 : -1)
        }}
        title="Click or scroll to change month"
      >
        <span>{MONTHS[viewCursor.month]}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      <button
        type="button"
        className={`calendar-picker-trigger ${
          pickerOpen && pickerFocus === 'year' ? 'is-open' : ''
        }`}
        onClick={() => togglePicker('year')}
        onWheel={(e) => {
          e.preventDefault()
          shiftYear(e.deltaY > 0 ? 1 : -1)
        }}
        title="Click or scroll to change year"
      >
        <span>{viewCursor.year}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
    </div>
  )

  return (
    <div className="calendar-layout">
      <ProjectSection
        title={monthTriggerTitle}
        variant="elevated"
        action={
          <div className="calendar-nav-controls">
            {showTodayJump && (
              <button
                type="button"
                className="calendar-today-btn"
                onClick={handleJumpToday}
              >
                Today
              </button>
            )}
            <button
              type="button"
              className="calendar-arrow-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="calendar-arrow-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        }
      >
        <div className="phone-calendar-shell">
          {pickerOpen ? (
            <div className="wheel-picker-panel">
              <div className="wheel-columns">
                <ScrollWheelColumn
                  label="Month"
                  items={MONTHS}
                  selectedValue={MONTHS[viewCursor.month]}
                  isFocused={pickerFocus === 'month'}
                  onSelect={(monthName) => {
                    const monthIdx = MONTHS.indexOf(monthName)
                    if (monthIdx >= 0) {
                      setViewCursor((prev) => ({ ...prev, month: monthIdx }))
                    }
                  }}
                />
                <ScrollWheelColumn
                  label="Year"
                  items={YEARS}
                  selectedValue={viewCursor.year}
                  isFocused={pickerFocus === 'year'}
                  onSelect={(yr) =>
                    setViewCursor((prev) => ({ ...prev, year: yr }))
                  }
                />
              </div>
              <div className="wheel-picker-footer">
                <span className="wheel-picker-hint">Scroll or tap to pick</span>
                <button
                  type="button"
                  className="primary-pill-btn wheel-done-btn"
                  onClick={() => setPickerOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="phone-calendar">
              <div className="phone-calendar-weekdays" aria-hidden="true">
                {WEEKDAYS.map((day) => (
                  <span key={day} className="phone-weekday-label">
                    {day}
                  </span>
                ))}
              </div>

              <div className="phone-calendar-grid" role="grid" aria-label="Monthly calendar">
                {cells.map((cell) => {
                  const dayTasks = tasksByDate[cell.key] || []
                  const isToday = cell.key === todayKey
                  const isSelected = cell.key === selectedDate
                  const dotTasks = dayTasks.slice(0, 3)

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={`${formatSelectedDayHeading(cell.key)}, ${dayTasks.length} tasks`}
                      onClick={() => handleSelectDay(cell)}
                      onDragOver={(event) => { event.preventDefault(); setDropDate(cell.key) }}
                      onDragLeave={() => setDropDate(null)}
                      onDrop={(event) => handleDropTask(event, cell.key)}
                      className={`phone-day-cell ${
                        !cell.inCurrentMonth ? 'is-outside' : ''
                      } ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${dropDate === cell.key ? 'is-drop-target' : ''}`}
                    >
                      <span className="phone-day-num">{cell.dayNumber}</span>
                      <span className="phone-day-dots" aria-hidden="true">
                        {dotTasks.map((t) => {
                          const dotClass = t.completed
                            ? 'dot-done'
                            : isOverdueDate(t.dueDate, todayKey)
                              ? 'dot-overdue'
                              : 'dot-pending'
                          return <span key={t.id} className={`phone-day-dot ${dotClass}`} />
                        })}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </ProjectSection>

      <ProjectSection
        title={formatSelectedDayHeading(selectedDate)}
        count={selectedDayTasks.length}
        subtitle={
          relativeLabel === 'Today' ||
          relativeLabel === 'Tomorrow' ||
          relativeLabel === 'Yesterday'
            ? `${relativeLabel} • Schedule & tasks`
            : `${selectedDate} • Schedule & tasks`
        }
        variant="elevated"
      >
        <p className="schedule-hint">
          <span className="schedule-hint-desktop">Drag a task onto a date to reschedule it.</span>
          <span className="schedule-hint-mobile">Tap a task to change its date.</span>
        </p>
        <form className="calendar-quick-add" onSubmit={handleQuickAddForDay}>
          <div className="quick-add-input-wrap">
            <Plus size={16} className="quick-add-plus" aria-hidden="true" />
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={`Add task for ${relativeLabel}...`}
              aria-label={`Add task for ${relativeLabel}`}
              className="quick-add-input"
            />
          </div>

          <div className="quick-add-controls">
            <TimeField value={quickTime} onChange={setQuickTime} />
            <button
              type="submit"
              className="quick-add-submit"
              disabled={!quickTitle.trim()}
            >
              Add
            </button>
          </div>
        </form>

        {selectedDayTasks.length === 0 ? (
          <div className="calendar-empty-state">
            <CalendarDays size={22} aria-hidden="true" />
            <p>No tasks scheduled for {relativeLabel}. Add one above!</p>
          </div>
        ) : (
          <div className="task-list">
            {selectedDayTasks.map((task) => (
              <TaskItem
                key={task.id}
                project={task}
                onToggle={onToggleTask}
                onOpen={onOpenProject}
                onMoveToToday={onMoveToToday}
                onScheduleDrop={onUpdateTask}
              />
            ))}
          </div>
        )}
      </ProjectSection>
    </div>
  )
}

export default CalendarView
