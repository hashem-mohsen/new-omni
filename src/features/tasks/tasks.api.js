// =============================================================
// Tasks API
// -------------------------------------------------------------
//   getTasks({ tab, q, agent, page })
//       → { tasks, total, counts: { tabs, agents }, agents, me }
//       tab: all | open | dueToday | overdue | completed (dueToday is "today" in the API)
//       agent: an agent uid or '' (all) · TASKS_PAGE_SIZE a page (P-02 / GAP-TK03)
//       tz: the browser's offset in minutes (UTC+2 → -120) for today / overdue
//   getTask({ id })          → the task with its activity (events)
//   createTask(values)       → { id, agentName }
//   updateTask(id, values)   Edit (title, contact, agent, due, note)
//   reassignTask(id, agentId)
//   setTaskDone(id, done)    Mark as completed / Mark as open (done: false – GAP-TK08)
//   deleteTask(id)
// A task: { id, title, contact: { name, phone, mobile, chatId, origin, platform },
//   chatId, source (platform, or 'manual' without a conversation), agentId,
//   agentName, dueAt, note, completed, createdAt, createdBy,
//   activity: [{ id, text, at }] (English text from the API – GAP-TK09) }
// =============================================================
import { api } from '@/shared/api/apiClient'
import { PLATFORM_FROM_CHANNEL } from '@/features/channels/channels.utils'

export const TASKS_PAGE_SIZE = 10

// Our tab names → the API's
const API_TAB = { dueToday: 'today' }

// A WhatsApp group id is not a phone number
const isPhoneNumber = (mobile) => /^\d{6,15}$/.test(mobile ?? '')

function toTask(row) {
  const platform = row.origin ? (PLATFORM_FROM_CHANNEL[row.origin] ?? 'whatsapp') : null
  const mobile = row.contact?.mobile ?? ''
  return {
    id: String(row.id),
    title: row.title ?? '',
    contact: {
      name: row.contact?.name ?? '',
      mobile,
      phone: isPhoneNumber(mobile) ? `+${mobile}` : null,
      chatId: row.chat_id ?? null,
      origin: row.origin ?? null,
      platform,
    },
    chatId: row.chat_id ?? null,
    source: row.chat_id && platform ? platform : 'manual',
    agentId: row.agent_uid ?? null,
    agentName: row.agent_name ?? null,
    dueAt: row.due_at,
    note: row.note ?? '',
    completed: row.status === 'completed' || Boolean(row.completed_at),
    createdAt: row.created_at,
    createdBy: row.created_by ?? '',
    activity: (row.events ?? []).map((event, index) => ({ id: `${index}`, text: event.text, at: event.at })),
  }
}

export async function getTasks({ tab, q, agent, page }, { signal } = {}) {
  const query = {
    tab: API_TAB[tab] ?? tab,
    q: q.trim(),
    agent,
    page,
    size: TASKS_PAGE_SIZE,
    tz: new Date().getTimezoneOffset(),
  }
  const { data } = await api.get('/api/omni_tasks/list', query, { signal })
  const agents = (data.agents ?? []).map((item) => ({ id: item.uid, name: item.name, open: item.open ?? 0 }))
  const counts = data.counts ?? {}
  return {
    tasks: (data.rows ?? []).map(toTask),
    total: Number(data.total) || 0,
    counts: {
      tabs: { all: counts.all, open: counts.open, dueToday: counts.today, overdue: counts.overdue, completed: counts.completed },
      agents: Object.fromEntries(agents.map((item) => [item.id, item.open])),
    },
    agents,
    me: data.me ?? null,
  }
}

export async function getTask({ id }, { signal } = {}) {
  if (!id) return null
  const { data } = await api.get('/api/omni_tasks/get', { id }, { signal })
  return toTask(data)
}

// The contact as the API expects it on create / edit
const contactBody = (contact) => ({
  name: contact.name,
  mobile: contact.mobile,
  chat_id: contact.chatId ?? null,
  origin: contact.origin ?? null,
})

// `values` from the task form: { title, contact, agentId, dueAt, note }
export async function createTask(values) {
  const contact = contactBody(values.contact)
  const { data } = await api.post('/api/omni_tasks/create', {
    title: values.title,
    contact,
    name: contact.name,
    mobile: contact.mobile,
    chat_id: contact.chat_id,
    origin: contact.origin,
    // When the conversation was last active (now for a contact without one)
    at: values.contact.lastAt ?? new Date().toISOString(),
    agent_uid: values.agentId ?? null,
    due_at: values.dueAt,
    note: values.note,
  })
  return { id: String(data.id), agentName: data.agent_name ?? null }
}

export async function updateTask(id, values) {
  await api.post('/api/omni_tasks/update', {
    id: Number(id),
    title: values.title,
    contact: contactBody(values.contact),
    agent_uid: values.agentId ?? null,
    due_at: values.dueAt,
    note: values.note,
  })
}

export async function reassignTask(id, agentId) {
  await api.post('/api/omni_tasks/update', { id: Number(id), agent_uid: agentId })
}

export async function setTaskDone(id, done) {
  await api.post('/api/omni_tasks/complete', { id: Number(id), done })
}

export async function deleteTask(id) {
  await api.post('/api/omni_tasks/delete', { id: Number(id) })
}
