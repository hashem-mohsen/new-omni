// =============================================================
// Contacts API – MOCK for now (decision GAP-27: no contacts endpoints yet)
// -------------------------------------------------------------
// Each function has the signature the page needs from the real API, and
// resolves with mock data. When the backend is ready, replace the bodies
// with `api.get / api.post` calls (see agents.api.js) – the page stays as is.
//   getContacts()            → { contacts, summary, agents, labels, channelAccounts }
//   createContact(values)    → the created contact
//   updateContact(id, values)→ the updated fields
//   deleteContact(id)
//   assignAgent(id, agentId) (agentId null = unassigned)
//   addNote(id, text)        → the created note
// =============================================================
import { AGENTS, CHANNEL_ACCOUNTS, CONTACTS, LABELS, SUMMARY } from './contacts.mock'

// A tiny delay so loading states behave like a real request
const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 150))

export async function getContacts() {
  return respond({
    contacts: CONTACTS,
    summary: SUMMARY,
    agents: AGENTS,
    labels: LABELS,
    channelAccounts: CHANNEL_ACCOUNTS,
  })
}

export async function createContact(values) {
  const now = new Date().toISOString()
  return respond({
    id: crypto.randomUUID(),
    handle: null,
    company: '',
    createdAt: now,
    lastInteractionAt: now,
    notes: [],
    conversations: [],
    ...values,
  })
}

export async function updateContact(_id, values) {
  return respond(values)
}

export async function deleteContact() {
  return respond(null)
}

export async function assignAgent() {
  return respond(null)
}

export async function addNote(_id, { text, author }) {
  return respond({ id: crypto.randomUUID(), text, author, at: new Date().toISOString(), internal: true })
}
