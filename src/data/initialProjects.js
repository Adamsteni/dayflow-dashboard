import { getLocalDateKey } from '../utils/dates'

// Creates fresh day-to-day sample tasks anchored to the user's current calendar date.
export function createInitialTasks() {
  const yesterday = getLocalDateKey(-1)
  const today = getLocalDateKey(0)
  const tomorrow = getLocalDateKey(1)
  const inThreeDays = getLocalDateKey(3)

  return [
    {
      id: 'todo-1',
      title: 'Morning deep work & clear inbox',
      category: 'Work',
      orb: 'laptop',
      dueDate: today,
      dueTime: '09:00',
      repeat: 'daily',
      priority: 'high',
      completed: false,
      started: true,
      subtasks: [
        { id: 'st-1-1', title: 'Review today’s top 3 priorities', done: true },
        { id: 'st-1-2', title: 'Reply to urgent emails & messages', done: true },
        { id: 'st-1-3', title: 'Finish 45-min focus block', done: false },
      ],
    },
    {
      id: 'todo-2',
      title: 'Pick up groceries & pharmacy refill',
      category: 'Personal',
      orb: 'shopping',
      dueDate: today,
      dueTime: '17:30',
      repeat: 'none',
      priority: 'medium',
      completed: false,
      started: true,
      subtasks: [
        { id: 'st-2-1', title: 'Fresh produce & coffee beans', done: true },
        { id: 'st-2-2', title: 'Oat milk, eggs & sourdough', done: false },
        { id: 'st-2-3', title: 'Collect prescription at counter', done: false },
      ],
    },
    {
      id: 'todo-3',
      title: 'Pay monthly utility & internet bill',
      category: 'Errands',
      orb: 'receipt',
      dueDate: yesterday,
      dueTime: '18:00',
      repeat: 'none',
      priority: 'high',
      completed: false,
      started: true,
      subtasks: [],
    },
    {
      id: 'todo-4',
      title: 'Dentist checkup & insurance form',
      category: 'Health',
      orb: 'heart',
      dueDate: tomorrow,
      dueTime: '10:00',
      repeat: 'none',
      priority: 'medium',
      completed: false,
      started: false,
      subtasks: [
        { id: 'st-4-1', title: 'Bring updated dental card', done: false },
        { id: 'st-4-2', title: 'Leave 15 mins early for parking', done: false },
      ],
    },
    {
      id: 'todo-5',
      title: 'Weekend meal prep & laundry',
      category: 'Home',
      orb: 'home',
      dueDate: inThreeDays,
      dueTime: '11:00',
      repeat: 'weekly',
      priority: 'low',
      completed: false,
      started: false,
      subtasks: [
        { id: 'st-5-1', title: 'Wash & fold bedding', done: false },
        { id: 'st-5-2', title: 'Prep lunches for Mon–Wed', done: false },
      ],
    },
    {
      id: 'todo-6',
      title: '30-minute morning walk & hydration',
      category: 'Health',
      orb: 'coffee',
      dueDate: today,
      dueTime: '07:30',
      repeat: 'daily',
      priority: 'medium',
      completed: true,
      started: false,
      subtasks: [],
    },
  ]
}
