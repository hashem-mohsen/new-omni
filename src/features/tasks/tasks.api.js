// =============================================================
// Tasks API – MOCK for now (no tasks endpoints yet)
// -------------------------------------------------------------
// Same idea as contacts.api.js: each function has the signature the page
// needs and resolves with mock data; swap the bodies for api.get / api.post
// calls when the backend is ready.
//   getTasks()              → { tasks, summary, contacts, agents, channelAccounts }
//   createTask(values)      → the created task
//   updateTask(id, values)  → the updated fields
//   deleteTask(id)
// =============================================================
import { AGENTS, CHANNEL_ACCOUNTS, CONTACTS, SUMMARY, TASKS } from './tasks.mock'

const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 150))

export async function getTasks() {
  return respond({ tasks: TASKS, summary: SUMMARY, contacts: CONTACTS, agents: AGENTS, channelAccounts: CHANNEL_ACCOUNTS })
}

export async function createTask(values) {
  return respond({ id: crypto.randomUUID(), completed: false, ...values })
}

export async function updateTask(_id, values) {
  return respond(values)
}

export async function deleteTask() {
  return respond(null)
}
