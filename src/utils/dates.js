// Local calendar date helpers (YYYY-MM-DD) for day-to-day task scheduling.

export function getLocalDateKey(offsetDays = 0) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offsetDays)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isValidDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function isOverdueDate(dueDateKey, todayKey = getLocalDateKey(0)) {
  if (!isValidDateKey(dueDateKey)) return false
  return dueDateKey < todayKey
}

export function isTodayOrOverdue(dueDateKey, todayKey = getLocalDateKey(0)) {
  if (!isValidDateKey(dueDateKey)) return true
  return dueDateKey <= todayKey
}

export function isUpcomingDate(dueDateKey, todayKey = getLocalDateKey(0)) {
  if (!isValidDateKey(dueDateKey)) return false
  return dueDateKey > todayKey
}

export function formatRelativeDueDate(dueDateKey, todayKey = getLocalDateKey(0)) {
  if (!isValidDateKey(dueDateKey)) return 'Today'
  if (dueDateKey === todayKey) return 'Today'

  const yesterdayKey = getLocalDateKey(-1)
  if (dueDateKey === yesterdayKey) return 'Yesterday'

  const tomorrowKey = getLocalDateKey(1)
  if (dueDateKey === tomorrowKey) return 'Tomorrow'

  const [y, m, d] = dueDateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  })
}

export function formatTimeDisplay(time24) {
  if (!time24) return 'Anytime'
  if (/AM|PM/i.test(time24)) return time24
  const [hStr, mStr] = time24.split(':')
  const h = Number(hStr)
  if (Number.isNaN(h)) return time24
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${mStr || '00'} ${suffix}`
}

export function isWeekday(dateKey = getLocalDateKey(0)) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const day = new Date(y, m - 1, d).getDay()
  return day >= 1 && day <= 5
}

export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKey(dateKey) {
  if (!isValidDateKey(dateKey)) return new Date()
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getMonthGridDays(year, month) {
  const firstOfMonth = new Date(year, month, 1)
  const startDayOfWeek = firstOfMonth.getDay() // 0 = Sun
  const startDate = new Date(year, month, 1 - startDayOfWeek)

  // Always build 42 cells (6 weeks) so the calendar height stays steady when flipping months
  const cells = []
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i)
    cells.push({
      key: toDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month,
    })
  }
  return cells
}

export function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

export function formatSelectedDayHeading(dateKey) {
  const date = parseDateKey(dateKey)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}
