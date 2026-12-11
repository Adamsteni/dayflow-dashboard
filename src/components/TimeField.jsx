import { useEffect, useRef, useState } from 'react'

// Small scrollable minute picker: shows a few minutes at once, scroll for more.
function MinutePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const listRef = useRef(null)
  const minuteOptions = Array.from({ length: 60 }, (_, i) => i)

  useEffect(() => {
    function handleOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  useEffect(() => {
    if (!open || !listRef.current) return
    const selected = listRef.current.querySelector('[data-selected="true"]')
    if (selected) selected.scrollIntoView({ block: 'center' })
  }, [open])

  return (
    <div className="minute-picker" ref={rootRef}>
      <button
        type="button"
        className="time-select minute-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Minute"
        aria-expanded={open}
      >
        {String(value).padStart(2, '0')}
      </button>

      {open && (
        <div className="minute-list" ref={listRef} role="listbox" aria-label="Minutes">
          {minuteOptions.map((m) => (
            <button
              key={m}
              type="button"
              role="option"
              aria-selected={m === value}
              data-selected={m === value}
              className={`minute-option ${m === value ? 'is-selected' : ''}`}
              onClick={() => {
                onChange(m)
                setOpen(false)
              }}
            >
              {String(m).padStart(2, '0')}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// TimeField lets the user pick a time in 12-hour (AM/PM) or 24-hour format.
// It stores the value as "HH:MM" (24-hour) so the rest of the app stays consistent.
function TimeField({ value, onChange, id }) {
  // "12" or "24" display mode
  const [mode, setMode] = useState('12')

  // Split the stored value ("HH:MM") into numbers.
  const [hour24Str, minuteStr] = (value || '09:00').split(':')
  const hour24 = Number(hour24Str || 0)
  const minute = Number(minuteStr || 0)

  // Convert 24-hour hour to 12-hour display values.
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12

  function updateTime(nextHour24, nextMinute) {
    const hh = String(nextHour24).padStart(2, '0')
    const mm = String(nextMinute).padStart(2, '0')
    onChange(`${hh}:${mm}`)
  }

  function handleHour12Change(e) {
    const newHour12 = Number(e.target.value)
    let nextHour24 = newHour12 % 12 // 12 becomes 0 for now
    if (period === 'PM') nextHour24 += 12
    // 12 AM => 0, 12 PM => 12 (handled by above)
    if (period === 'AM' && newHour12 === 12) nextHour24 = 0
    if (period === 'PM' && newHour12 === 12) nextHour24 = 12
    updateTime(nextHour24, minute)
  }

  function handlePeriodChange(e) {
    const nextPeriod = e.target.value
    let nextHour24 = hour12 % 12
    if (nextPeriod === 'PM') nextHour24 += 12
    if (nextPeriod === 'AM' && hour12 === 12) nextHour24 = 0
    if (nextPeriod === 'PM' && hour12 === 12) nextHour24 = 12
    updateTime(nextHour24, minute)
  }

  function handleHour24Change(e) {
    updateTime(Number(e.target.value), minute)
  }

  function handleMinuteChange(nextMinute) {
    updateTime(hour24, nextMinute)
  }

  return (
    <div className="time-field">
      <div className="time-field-selects">
        {mode === '12' ? (
          <>
            <select
              id={id}
              className="time-select"
              value={hour12}
              onChange={handleHour12Change}
              aria-label="Hour"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>

            <span className="time-sep">:</span>

            <MinutePicker value={minute} onChange={handleMinuteChange} />

            <select
              className="time-select time-select-period"
              value={period}
              onChange={handlePeriodChange}
              aria-label="AM or PM"
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </>
        ) : (
          <>
            <select
              id={id}
              className="time-select"
              value={hour24}
              onChange={handleHour24Change}
              aria-label="Hour"
            >
              {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}
                </option>
              ))}
            </select>

            <span className="time-sep">:</span>

            <MinutePicker value={minute} onChange={handleMinuteChange} />
          </>
        )}
      </div>

      <button
        type="button"
        className={`time-mode-btn ${mode === '24' ? 'is-active' : ''}`}
        onClick={() => setMode((prev) => (prev === '12' ? '24' : '12'))}
        aria-label={`Switch to ${mode === '12' ? '24-hour' : '12-hour'} format`}
        title={`Switch to ${mode === '12' ? '24-hour' : '12-hour'} format`}
        aria-pressed={mode === '24'}
      >
        24h
      </button>
    </div>
  )
}

export default TimeField
