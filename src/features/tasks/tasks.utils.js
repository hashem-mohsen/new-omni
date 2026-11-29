// =============================================================
// Tasks – pure helpers (no React)
// =============================================================
import { daysAgo } from '@/features/contacts/contacts.utils'

export const TABS = ['all', 'open', 'dueToday', 'overdue', 'completed']

// Status → <Pill> tone (Figma: amber · red · navy-blue · green)
export const STATUS_TONES = { dueToday: 'amber', overdue: 'red', open: 'indigo', completed: 'green' }

// One status per task (decision T-05), by calendar day:
//   completed → overdue (due before today) → dueToday → open (later)
export function getStatus(task) {
  if (task.completed) return 'completed'
  const days = daysAgo(task.dueAt)
  if (days > 0) return 'overdue'
  if (days === 0) return 'dueToday'
  return 'open'
}

export const matchesTab = (task, tab) => tab === 'all' || getStatus(task) === tab

// 'all' · 'me' (agent id of the signed-in user) · 'none' (unassigned) · agent id
export function matchesAgent(task, filter, myAgentId) {
  if (filter === 'all') return true
  if (filter === 'none') return !task.agentId
  if (filter === 'me') return Boolean(myAgentId) && task.agentId === myAgentId
  return task.agentId === filter
}

// Task title or contact name
export function matchesQuery(task, contactName, query) {
  const text = query.trim().toLowerCase()
  return !text || task.title.toLowerCase().includes(text) || contactName.toLowerCase().includes(text)
}

// "2026-11-22" + "10:00" (local) → ISO; and back
export function toDueAt(date, time) {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = (time || '09:00').split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes).toISOString()
}

export function fromDueAt(iso) {
  const date = new Date(iso)
  const pad = (value) => String(value).padStart(2, '0')
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  }
}

// Every 30 minutes: "00:00" … "23:30" (decision T-09)
export const TIME_SLOTS = Array.from({ length: 48 }, (_, index) => {
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(Math.floor(index / 2))}:${index % 2 ? '30' : '00'}`
})
