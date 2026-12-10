import { useState } from 'react'
import { Calendar, Plus, Repeat } from 'lucide-react'
import { inferTaskBadge } from './Icons'
import { getLocalDateKey } from '../utils/dates'

function QuickAddBar({ onQuickAdd }) {
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState('today')
  const [repeatDaily, setRepeatDaily] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const dueDate = when === 'tomorrow' ? getLocalDateKey(1) : getLocalDateKey(0)
    const orb = inferTaskBadge(trimmed)

    onQuickAdd({
      id: `todo-${Date.now()}`,
      title: trimmed,
      category: 'Personal',
      orb,
      dueDate,
      dueTime: '',
      repeat: repeatDaily ? 'daily' : 'none',
      priority: 'medium',
      completed: false,
      started: false,
      subtasks: [],
    })

    setTitle('')
    setRepeatDaily(false)
  }

  return (
    <form className="quick-add-bar" onSubmit={handleSubmit}>
      <div className="quick-add-input-wrap">
        <Plus size={16} className="quick-add-plus" aria-hidden="true" />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task for today and press Enter..."
          aria-label="Quick add task"
          className="quick-add-input"
        />
      </div>

      <div className="quick-add-controls">
        <button
          type="button"
          className={`quick-chip ${when === 'today' ? 'is-active' : ''}`}
          onClick={() => setWhen(when === 'today' ? 'tomorrow' : 'today')}
          title="Toggle Today / Tomorrow"
        >
          <Calendar size={13} aria-hidden="true" />
          <span>{when === 'today' ? 'Today' : 'Tomorrow'}</span>
        </button>

        <button
          type="button"
          className={`quick-chip ${repeatDaily ? 'is-active' : ''}`}
          onClick={() => setRepeatDaily((prev) => !prev)}
          title="Repeat daily"
        >
          <Repeat size={13} aria-hidden="true" />
          <span>Daily</span>
        </button>

        <button type="submit" className="quick-add-submit" disabled={!title.trim()}>
          Add
        </button>
      </div>
    </form>
  )
}

export default QuickAddBar
