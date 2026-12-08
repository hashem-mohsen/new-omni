// =============================================================
// Contacts API
// -------------------------------------------------------------
// Real API (phase C-1):
//   getContacts({ tab, q, channel, page })
//       → { contacts, total, counts: { tabs, platforms }, agents, labels }
//       tab: all | vip | followup | unassigned · channel: whatsapp | instagram |
//       messenger | telegram | '' (all) · CONTACTS_PAGE_SIZE a page (decision P-02 / GAP-CT01)
//   getChannelAccounts() → [{ id: "qr:2012…", platform, name }]
//   createContact(values)    → { id, name, agentName }   (the list reloads after it)
//   getContact({ key })      → the contact with first / last name (details drawer)
//   deleteContact(id)
//   assignAgent(id, agentId) (agentId null = unassigned)
//   updateContact(id, values) "Edit contact" (the list reloads after it)
// Still MOCK (GAP-CT05) – only changes this page:
//   addNote(id, text)        → the created note
// =============================================================
import { api } from '@/shared/api/apiClient'
import { getInboxAccounts } from '@/features/inbox/inbox.api'

export const CONTACTS_PAGE_SIZE = 10

// The API marks VIP with a flag – shown as the VIP label (amber chip, VIP tab)
const VIP_LABEL = { id: 'vip', name: 'VIP', tone: 'amber' }

// A tiny delay so loading states behave like a real request (mock actions)
const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 150))

const fromSeconds = (seconds) => (seconds ? new Date(Number(seconds) * 1000).toISOString() : null)

// A WhatsApp group id (or an old "number-timestamp" group id) is not a phone number
const isPhoneNumber = (mobile) => /^\d{6,15}$/.test(mobile ?? '')

// Labels may come as ids or as { id, name } – shown by id (GAP shape: none seen yet)
const labelId = (label) => (typeof label === 'object' && label !== null ? label.id : label)

// A list row → the page's contact. The API has one `name` (GAP-CT02); the
// account comes from the start of chat_id ("201286785201_…" → "qr:201286785201", GAP-CT04).
function toContact(row) {
  const accountNumber = (row.chat_id ?? '').split('_')[0]
  const labels = (row.labels ?? []).map(labelId)
  return {
    id: row.key,
    chatId: row.chat_id,
    firstName: row.name ?? '',
    lastName: '',
    phone: isPhoneNumber(row.mobile) ? `+${row.mobile}` : null,
    mobile: row.mobile ?? '', // as the API sends it (tasks send it back)
    origin: row.origin ?? null,
    handle: null,
    email: row.email ?? '',
    company: row.company ?? '',
    platform: row.channel,
    channelAccountId: accountNumber ? `${row.origin}:${accountNumber}` : null,
    labels: row.vip ? [VIP_LABEL.id, ...labels] : labels,
    agentId: row.agent?.uid ?? null,
    createdAt: fromSeconds(row.created_at),
    lastInteractionAt: fromSeconds(row.last_at),
    notes: [],
    conversations: [],
  }
}

// `size` – more rows for pickers (e.g. the task dialog's contact list)
export async function getContacts({ tab, q, channel, page, size = CONTACTS_PAGE_SIZE }, { signal } = {}) {
  const query = { tab, q: q.trim(), channel, page, size }
  const { data } = await api.get('/api/omni_contacts/list', query, { signal })
  return {
    contacts: (data.rows ?? []).map(toContact),
    total: Number(data.total) || 0,
    counts: { tabs: data.counts ?? {}, platforms: data.channels ?? {} },
    agents: (data.agents ?? []).map((agent) => ({ id: agent.uid, name: agent.name, title: '', open: agent.open ?? 0 })),
    labels: [
      VIP_LABEL,
      ...(data.labels ?? []).map((label) => ({ id: label.id, name: label.name ?? label.title ?? '', tone: 'neutral' })),
    ],
  }
}

export async function getChannelAccounts(params, options) {
  const accounts = await getInboxAccounts(params, options)
  return accounts.map((account) => ({ id: account.key, platform: account.platform, name: account.name }))
}

// "Add contact": the list reloads afterwards (server order / counts – GAP-CT10).
// VIP is a flag in the API, not a label – it is never sent as one (GAP-CT09).
// Resolves with the new contact's { id, name, agentName }.
export async function createContact(values) {
  const { data } = await api.post('/api/omni_contacts/create', {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    mobile: values.phone || '', // E.164 (GAP-CT08)
    email: values.email.trim(),
    channel_key: values.channelAccountId || null,
    labels: values.labels.filter((id) => id !== VIP_LABEL.id),
    agent_uid: values.agentId ?? null,
    note: values.note.trim(),
  })
  return { id: data.key, name: data.name, agentName: data.agent_name ?? null }
}

// One contact with its details – for the details drawer. The list's `name`
// is split here (first_name / last_name). conversations / tasks / notes are
// left empty until their shape is known (GAP-CT11).
export async function getContact({ key }, { signal } = {}) {
  if (!key) return null
  const { data } = await api.get('/api/omni_contacts/get', { key }, { signal })
  const contact = toContact(data)
  return {
    ...contact,
    firstName: data.first_name ?? contact.firstName,
    lastName: data.last_name ?? contact.lastName,
    channelAccountId: data.channel_key ?? contact.channelAccountId,
  }
}

export async function deleteContact(id) {
  await api.post('/api/omni_contacts/delete', { key: id })
}

// agentId null = unassigned (sent as agent_uid: null – not confirmed by the API yet)
export async function assignAgent(id, agentId) {
  await api.post('/api/omni_contacts/assign', { key: id, agent_uid: agentId })
}

// "Edit contact" – the same fields as Add except the channel and the note.
// VIP stays a flag (not sent as a label – GAP-CT09).
export async function updateContact(id, values) {
  await api.post('/api/omni_contacts/update', {
    key: id,
    first_name: values.firstName,
    last_name: values.lastName,
    mobile: values.phone || '',
    email: values.email,
    labels: values.labels.filter((label) => label !== VIP_LABEL.id),
    agent_uid: values.agentId ?? null,
  })
}

// Still MOCK (GAP-CT05) – payload not known yet

export async function addNote(_id, { text, author }) {
  return respond({ id: crypto.randomUUID(), text, author, at: new Date().toISOString(), internal: true })
}
