// =============================================================
// Settings API – MOCK for now (no settings endpoints yet)
// -------------------------------------------------------------
// Same idea as integrations.api.js: the signatures the pages need, backed by
// an in-memory copy of settings.mock.js (changes last until a page reload).
//   getWorkspace() / saveWorkspace(values)
//   getLabels() / saveLabel({ id?, name, color, description }) / deleteLabel(id)
//   getRoles() / saveRole({ id?, name, description, permissions }) / deleteRole(id, moveTo)
//   getNotifications() / saveNotifications(values)
//   getSubscription()   → { current, plans, orders }
//   sendSalesRequest(values)
// =============================================================
import { CURRENT_PLAN, CURRENT_USER, LABELS, NOTIFICATIONS, ORDERS, PLANS, ROLES, WORKSPACE } from './settings.mock'

const respond = (value, delay = 200) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))

const db = {
  workspace: structuredClone(WORKSPACE),
  labels: structuredClone(LABELS),
  roles: structuredClone(ROLES),
  notifications: structuredClone(NOTIFICATIONS),
}

const newId = (prefix) => `${prefix}${Date.now().toString(36)}`

// ---------- General ----------
export const getWorkspace = () => respond(db.workspace)

export function saveWorkspace(values) {
  db.workspace = { ...db.workspace, ...values }
  return respond(db.workspace, 500)
}

// ---------- Labels ----------
export const getLabels = () => respond(db.labels)

export function saveLabel({ id, ...values }) {
  const existing = id && db.labels.find((label) => label.id === id)
  if (existing) {
    Object.assign(existing, values)
    return respond(existing, 400)
  }
  const label = { id: newId('l'), usedOn: 0, createdBy: CURRENT_USER.name, ...values }
  db.labels.push(label)
  return respond(label, 400)
}

export function deleteLabel(id) {
  db.labels = db.labels.filter((label) => label.id !== id)
  return respond(null, 400)
}

// ---------- Roles ----------
export const getRoles = () => respond(db.roles)

export function saveRole({ id, ...values }) {
  const existing = id && db.roles.find((role) => role.id === id)
  if (existing) {
    Object.assign(existing, values)
    return respond(existing, 500)
  }
  const role = { id: newId('r'), members: 0, type: 'custom', ...values }
  db.roles.push(role)
  return respond(role, 500)
}

// Members of the deleted role move to `moveTo` (decision S-14)
export function deleteRole(id, moveTo) {
  const role = db.roles.find((item) => item.id === id)
  const target = moveTo && db.roles.find((item) => item.id === moveTo)
  if (target) target.members += role.members
  db.roles = db.roles.filter((item) => item.id !== id)
  return respond(null, 500)
}

// ---------- Notifications ----------
export const getNotifications = () => respond(db.notifications)

export function saveNotifications(values) {
  db.notifications = structuredClone(values)
  return respond(db.notifications, 500)
}

// ---------- Subscription ----------
export const getSubscription = () => respond({ current: CURRENT_PLAN, plans: PLANS, orders: ORDERS })

export const sendSalesRequest = (values) => respond({ received: true, ...values }, 700)
