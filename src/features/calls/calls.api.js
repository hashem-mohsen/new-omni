// =============================================================
// Calls API – MOCK for now (no calls endpoints yet)
// -------------------------------------------------------------
// Same idea as contacts.api.js / tasks.api.js: the signatures the pages need,
// resolving with mock data. Swap the bodies for api.get / api.post later.
//   getCalls()                → { logs, summary, flows, settings, numbers, fields }
//   saveFlow(flow)            → the saved flow (new ones get an id)
//   deleteFlow(id)
//   saveSettings(settings)
//   requestActivation()
// =============================================================
import { FIELDS, FLOWS, LOGS, NUMBERS, SETTINGS, SUMMARY } from './calls.mock'

const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 150))

export async function getCalls() {
  return respond({ logs: LOGS, summary: SUMMARY, flows: FLOWS, settings: SETTINGS, numbers: NUMBERS, fields: FIELDS })
}

export async function saveFlow(flow) {
  return respond({ ...flow, id: flow.id ?? crypto.randomUUID() })
}

export async function deleteFlow() {
  return respond(null)
}

export async function saveSettings(settings) {
  return respond(settings)
}

export async function requestActivation() {
  return respond(null)
}
