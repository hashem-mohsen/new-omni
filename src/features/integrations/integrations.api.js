// =============================================================
// Integrations API – MOCK for now (no integrations endpoints yet)
// -------------------------------------------------------------
// Same idea as reports.api.js: the signatures the page needs, backed by an
// in-memory copy of integrations.mock.js (changes last until a page reload).
// Swap the bodies for api.get / api.post later.
//   getIntegrations()                    → { apps, keys, webhooks }
//   connectGoogle(appId)                 → app   (stands in for the OAuth window, I-08)
//   saveAppSettings(appId, values)       → app   SMTP / MySQL test first: a password
//                                        containing "wrong" fails (I-15 / I-16) with
//                                        error.code = 'auth'
//   disconnectApp(appId)
//   createApiKey({ name, description })  → { key, record } – the full key only here (I-05)
//   revokeApiKey(id)
//   newWebhookSecret()                   → "whsec_…"
//   saveWebhook({ id?, url, events, secret }) → webhook
//   sendTestEvent(webhookId)             → delivery (always 200 OK in the mock)
//   retryDelivery(webhookId, deliveryId) → delivery (succeeds, I-24)
//   setWebhookEnabled(webhookId, enabled)
// =============================================================
import { API_KEYS, APPS, CURRENT_USER, GOOGLE_ACCOUNT, WEBHOOKS } from './integrations.mock'

const respond = (value, delay = 200) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))
const fail = (code, delay = 1200) =>
  new Promise((_, reject) =>
    setTimeout(() => {
      const error = new Error(code)
      error.code = code
      reject(error)
    }, delay),
  )

const SECRET_FIELDS = ['password', 'token', 'headerValue']

const db = {
  apps: structuredClone(APPS),
  keys: structuredClone(API_KEYS),
  webhooks: structuredClone(WEBHOOKS),
}

const hex = (length) => Array.from(crypto.getRandomValues(new Uint8Array(length / 2)), (byte) => byte.toString(16).padStart(2, '0')).join('')
const newId = (prefix) => `${prefix}${Date.now().toString(36)}${hex(4)}`
const now = () => new Date().toISOString()
const findApp = (appId) => db.apps.find((app) => app.id === appId)
const findWebhook = (id) => db.webhooks.find((webhook) => webhook.id === id)

export const getIntegrations = () => respond(db)

export function connectGoogle(appId) {
  const app = findApp(appId)
  Object.assign(app, { status: 'connected', account: GOOGLE_ACCOUNT, connectedBy: CURRENT_USER, connectedAt: now(), lastUsedAt: null })
  return respond(app, 1000)
}

export function saveAppSettings(appId, values) {
  const app = findApp(appId)
  const tested = app.kind === 'smtp' || app.kind === 'mysql'
  if (tested && String(values.password ?? '').toLowerCase().includes('wrong')) return fail('auth')
  // Secrets are never sent back by the server (an empty one on edit keeps the saved value)
  const rest = Object.fromEntries(Object.entries(values).filter(([key]) => !SECRET_FIELDS.includes(key)))
  const firstTime = app.status !== 'connected'
  Object.assign(app, {
    status: 'connected',
    settings: { ...app.settings, ...rest },
    ...(firstTime && { connectedBy: CURRENT_USER, connectedAt: now(), lastUsedAt: null }),
  })
  return respond(app, tested ? 1200 : 500)
}

export function disconnectApp(appId) {
  const app = findApp(appId)
  Object.assign(app, { status: 'disconnected', account: undefined, settings: undefined, connectedBy: undefined, connectedAt: undefined, lastUsedAt: undefined })
  return respond(app)
}

export function createApiKey({ name, description }) {
  const key = `omni_live_${hex(32)}`
  const record = { id: newId('k'), name, description, last4: key.slice(-4), createdBy: CURRENT_USER, createdAt: now(), lastUsedAt: null }
  db.keys.unshift(record)
  return respond({ key, record }, 500)
}

export function revokeApiKey(id) {
  db.keys = db.keys.filter((key) => key.id !== id)
  return respond(null)
}

// A few earlier deliveries so the log (and Retry, I-24) has something to show –
// one of them failed after 3 attempts (Figma "Webhook details & delivery log")
function sampleDeliveries(events) {
  const pick = (index) => events[index % events.length]
  return [
    { minutes: 9, status: 200, ms: 142, attempts: 1 },
    { minutes: 24, status: 500, ms: 0, attempts: 3 },
    { minutes: 41, status: 200, ms: 98, attempts: 1 },
    { minutes: 66, status: 200, ms: 121, attempts: 1 },
  ].map((item, index) => ({
    id: newId('d'),
    event: pick(index),
    at: new Date(Date.now() - item.minutes * 60_000).toISOString(),
    status: item.status,
    ms: item.ms,
    attempts: item.attempts,
  }))
}

export const newWebhookSecret = () => `whsec_${hex(24)}`

export function saveWebhook({ id, url, events, secret }) {
  const existing = id && findWebhook(id)
  if (existing) {
    Object.assign(existing, { url, events })
    return respond(existing, 400)
  }
  const webhook = { id: newId('w'), url, events, secret, enabled: true, createdAt: now(), deliveries: sampleDeliveries(events) }
  db.webhooks.unshift(webhook)
  return respond(webhook, 400)
}

export function sendTestEvent(webhookId) {
  const delivery = { id: newId('d'), event: 'test', at: now(), status: 200, ms: 120 + Math.round(Math.random() * 90), attempts: 1 }
  findWebhook(webhookId).deliveries.unshift(delivery)
  return respond(delivery, 800)
}

export function retryDelivery(webhookId, deliveryId) {
  const delivery = findWebhook(webhookId).deliveries.find((item) => item.id === deliveryId)
  Object.assign(delivery, { status: 200, ms: 90 + Math.round(Math.random() * 80), attempts: delivery.attempts + 1, at: now() })
  return respond(delivery, 800)
}

export function setWebhookEnabled(webhookId, enabled) {
  const webhook = findWebhook(webhookId)
  webhook.enabled = enabled
  return respond(webhook)
}
