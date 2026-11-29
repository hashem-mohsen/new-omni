// =============================================================
// Tasks – mock data (Figma "Tasks") until the API is ready
// -------------------------------------------------------------
// Contacts and agents come from the Contacts mock so the names match
// across both pages (T-12: separate stores; "View contact" links to Contacts – D-04).
//   task.contactId       contact id (CONTACTS)
//   task.conversationId  one of the contact's conversations, or null
//   task.source          platform of that conversation, or 'manual'
//   task.agentId         agent id (AGENTS) or null = unassigned
//   task.dueAt           ISO date-time; status is derived from it (tasks.utils.js)
//   task.createdAt / createdBy   when and by whom (drawer "Created")
//   task.activity        [{ id, type, at, by?, agentId?, dueAt?, source? }], oldest first
//                        type: created · assigned · unassigned · due · completed · reopened
// Due dates are relative to today so the statuses look like the Figma.
// =============================================================
export { AGENTS, CHANNEL_ACCOUNTS, CONTACTS } from '@/features/contacts/contacts.mock'

// Today ± `days`, at hh:mm
const dayAt = (days, hours, minutes = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

const RAW_TASKS = [
  {
    id: 't1',
    title: 'Send quote for 25 seats',
    contactId: 'c1',
    conversationId: 'v1',
    source: 'whatsapp',
    agentId: 'a1',
    dueAt: dayAt(0, 16),
    completed: false,
    note: 'Quote for 25 seats with the annual discount.',
  },
  {
    id: 't2',
    title: 'Call back about number transfer',
    contactId: 'c2',
    conversationId: 'v4',
    source: 'instagram',
    agentId: 'a2',
    dueAt: dayAt(0, 18, 30),
    completed: false,
    note: '',
  },
  {
    id: 't3',
    title: 'Confirm delivery of order NR-49291',
    contactId: 'c5',
    conversationId: 'v7',
    source: 'whatsapp',
    agentId: 'a5',
    dueAt: dayAt(-1, 17),
    completed: false,
    note: '',
  },
  {
    id: 't4',
    title: 'Share the Ramadan catalog',
    contactId: 'c3',
    conversationId: null,
    source: 'manual',
    agentId: 'a3',
    dueAt: dayAt(4, 10),
    completed: false,
    note: 'Share both the PDF and the WhatsApp catalog link.',
  },
  {
    id: 't5',
    title: 'Follow up on demo request',
    contactId: 'c4',
    conversationId: 'v6',
    source: 'messenger',
    agentId: 'a4',
    dueAt: dayAt(-3, 14),
    completed: true,
    note: '',
  },
  {
    id: 't6',
    title: 'Update billing details',
    contactId: 'c6',
    conversationId: null,
    source: 'manual',
    agentId: 'a2',
    dueAt: dayAt(-4, 11),
    completed: true,
    note: '',
  },
  {
    id: 't7',
    title: 'Send size guide',
    contactId: 'c7',
    conversationId: 'v9',
    source: 'instagram',
    agentId: null,
    dueAt: dayAt(6, 12),
    completed: false,
    note: '',
  },
]

// Created this morning (14:22 for today's tasks, otherwise 2 days before
// the due date), then the activity that creation produced (D-02 / D-03)
function withHistory(task) {
  const due = new Date(task.dueAt)
  const created = new Date(due)
  if (due.toDateString() === new Date().toDateString()) created.setHours(14, 22, 0, 0)
  else created.setDate(created.getDate() - 2)
  const createdAt = created.toISOString()
  const plus = (minutes) => new Date(created.getTime() + minutes * 60_000).toISOString()
  const by = 'Sara Hassan'
  const activity = [
    { id: `${task.id}-a1`, type: 'created', at: createdAt, by, source: task.source },
    task.agentId && { id: `${task.id}-a2`, type: 'assigned', at: createdAt, by, agentId: task.agentId },
    { id: `${task.id}-a3`, type: 'due', at: plus(1), by, dueAt: task.dueAt },
    task.completed && { id: `${task.id}-a4`, type: 'completed', at: task.dueAt, by },
  ].filter(Boolean)
  return { ...task, createdAt, createdBy: by, activity }
}

export const TASKS = RAW_TASKS.map(withHistory)

// Workspace totals (the list is one page of them) – Figma tab / filter counts
export const SUMMARY = {
  total: 64,
  open: 28,
  dueToday: 9,
  overdue: 4,
  completed: 27,
  // Tasks per agent (agent filter + "9 open" in Reassign); 'none' = unassigned
  agents: { a1: 9, a2: 6, a5: 4, a3: 5, a4: 7, none: 1 },
}
