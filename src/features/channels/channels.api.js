// =============================================================
// Channels API – MOCK for now (no channels endpoints yet)
// -------------------------------------------------------------
// Same idea as integrations.api.js: the signatures the pages need, backed by
// an in-memory copy of channels.mock.js (changes last until a page reload).
// Swap the bodies for api.get / api.post later.
//   getChannels({ demo })          → { channels, checkedAt, instagramAccounts,
//                                      facebookPages, cloudWebhook, widget, workspace }
//                                    demo 'attention' → "Sales line" logged out (C-08)
//   connectWhatsApp(method, { reconnectId, phoneNumberId, wabaId, token })
//                                  → channel (new, or the reconnected one)
//                                    Cloud API: a token not starting with "EAA"
//                                    fails with error.code = 'token' (C-16)
//   connectAccount(platform, accountId, reconnectId?) → channel   Instagram / Messenger
//   connectTelegram({ token, name, reconnectId }) → channel
//                                    token not like "123456789:AAH…" (~35 chars)
//                                    fails with error.code = 'token' (C-17)
//   renameChannel(id, name)        → channel
//   disconnectChannel(id)
//   saveWidget(widget)             → widget
// =============================================================
import {
  CHANNELS,
  CLOUD_NUMBER,
  CLOUD_WEBHOOK,
  CURRENT_USER,
  FACEBOOK_PAGES,
  INSTAGRAM_ACCOUNTS,
  META_ACCOUNT,
  QR_PROFILE,
  TELEGRAM_BOT,
  WIDGET,
  WORKSPACE_NAME,
  WORKSPACE_SLUG,
} from './channels.mock'
import { TELEGRAM_TOKEN } from './channels.utils'

const respond = (value, delay = 200) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))
const fail = (code, delay = 1200) =>
  new Promise((_, reject) =>
    setTimeout(() => {
      const error = new Error(code)
      error.code = code
      reject(error)
    }, delay),
  )

const db = {
  channels: structuredClone(CHANNELS),
  checkedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
  widget: structuredClone(WIDGET),
  demo: null,
}

const now = () => new Date().toISOString()
const newId = () => `ch-${Date.now().toString(36)}`
const find = (id) => db.channels.find((channel) => channel.id === id)

// Adds a new channel, or brings a reconnected one back (same row, C-07)
function upsert(reconnectId, values) {
  const existing = reconnectId && find(reconnectId)
  if (existing) {
    Object.assign(existing, { status: 'connected', issue: undefined })
    return existing
  }
  const channel = {
    id: newId(),
    status: 'connected',
    connectedAt: now(),
    connectedBy: CURRENT_USER,
    agents: [],
    openConversations: 0,
    ...values,
  }
  db.channels.push(channel)
  return channel
}

export function getChannels(params) {
  const demo = params?.demo // useApiData passes null when there are no params
  // "Channels — Connection needs attention": the QR number was logged out
  if (demo === 'attention' && db.demo !== 'attention') {
    db.demo = 'attention'
    Object.assign(find('ch-sales') ?? {}, { status: 'disconnected', issue: 'loggedOut' })
  }
  return respond({
    channels: db.channels,
    checkedAt: db.checkedAt,
    instagramAccounts: INSTAGRAM_ACCOUNTS,
    facebookPages: FACEBOOK_PAGES,
    cloudWebhook: CLOUD_WEBHOOK,
    widget: db.widget,
    workspace: { slug: WORKSPACE_SLUG, name: WORKSPACE_NAME },
  })
}

export function connectWhatsApp(method, { reconnectId, token } = {}) {
  if (method === 'cloud' && !String(token ?? '').trim().startsWith('EAA')) return fail('token')
  const source = { qr: QR_PROFILE, embedded: META_ACCOUNT, cloud: CLOUD_NUMBER }[method]
  const channel = upsert(reconnectId, {
    platform: 'whatsapp',
    method,
    name: source.name,
    identifier: source.identifier,
    businessAccount: source.businessAccount ?? null,
    templates: 0,
  })
  return respond(channel, method === 'cloud' ? 1200 : 400)
}

export function connectAccount(platform, accountId, reconnectId) {
  const account = (platform === 'instagram' ? INSTAGRAM_ACCOUNTS : FACEBOOK_PAGES).find((item) => item.id === accountId)
  const name = platform === 'instagram' ? account.handle : account.name
  const channel = upsert(reconnectId, { platform, method: platform, accountId, name, identifier: name })
  return respond(channel, 900)
}

export function connectTelegram({ token, name, reconnectId }) {
  if (!TELEGRAM_TOKEN.test(token.trim())) return fail('token')
  const channel = upsert(reconnectId, {
    platform: 'telegram',
    method: 'telegram',
    name: name.trim() || TELEGRAM_BOT.name,
    identifier: TELEGRAM_BOT.identifier,
  })
  if (reconnectId && name.trim()) channel.name = name.trim()
  return respond(channel, 900)
}

export function renameChannel(id, name) {
  const channel = find(id)
  channel.name = name
  return respond(channel)
}

export function disconnectChannel(id) {
  db.channels = db.channels.filter((channel) => channel.id !== id)
  return respond(null, 400)
}

export function saveWidget(widget) {
  db.widget = structuredClone(widget)
  return respond(db.widget, 400)
}
