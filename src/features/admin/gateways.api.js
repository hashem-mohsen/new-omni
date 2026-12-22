// =============================================================
// Payment gateways API – MOCK for now (UI only, no endpoints yet)
//   getGateways()        → { [id]: { enabled, ...fields } }
//   saveGateways(values) → the saved values
// Backed by an in-memory copy of gateways.mock.js (lasts until a reload).
// Swap the bodies for /api/admin/* calls (adminCall in admin.api.js) later.
// =============================================================
import { GATEWAY_VALUES } from './gateways.mock'

const respond = (value, delay = 300) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))

let db = structuredClone(GATEWAY_VALUES)

export const getGateways = () => respond(db)

export function saveGateways(values) {
  db = structuredClone(values)
  return respond(db, 600)
}
