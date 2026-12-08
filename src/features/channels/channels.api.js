// =============================================================
// Channels API
// -------------------------------------------------------------
// Real API:
//   getChannels()                  → { channels, checkedAt, …mock extras below }
//                                    channels = /agent_accounts/overview accounts:
//                                    { id/key "qr:2012…", platform, method, name,
//                                      identifier "+2012…", status, agents: [names] }
//   renameChannel(channel, name)   → channel   (account/rename)
//   disconnectChannel(channel)     account/delete, confirm = the name (GAP-CH09)
//   startQr(ownerUid)              → uniqueId (POST gen_qr; the QR follows)
//   getQrInstance(uniqueId)        → { status, qr, number } | null
//                                    status GENERATING → ACTIVE once scanned
//   renameAccount(key, label)      account name, key e.g. "qr:201286785201"
// Still MOCK (no endpoints yet – GAP-CH14): the other ways to connect and their data
//   connectWhatsApp('embedded' | 'cloud', …) · connectAccount(platform, accountId)
//   connectTelegram({ token, name }) – they return a channel that is not saved;
//   instagramAccounts · facebookPages · cloudWebhook · widget · workspace
//   saveWidget(widget)             → widget
// =============================================================
import { api } from '@/shared/api/apiClient'
import {
  CLOUD_NUMBER,
  CLOUD_WEBHOOK,
  CURRENT_USER,
  FACEBOOK_PAGES,
  INSTAGRAM_ACCOUNTS,
  META_ACCOUNT,
  TELEGRAM_BOT,
  WIDGET,
  WORKSPACE_NAME,
  WORKSPACE_SLUG,
} from './channels.mock'
import { PLATFORM_FROM_CHANNEL, TELEGRAM_TOKEN } from './channels.utils'

const respond = (value, delay = 200) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))
const fail = (code, delay = 1200) =>
  new Promise((_, reject) =>
    setTimeout(() => {
      const error = new Error(code)
      error.code = code
      reject(error)
    }, delay),
  )

const mockDb = { widget: structuredClone(WIDGET) }

// A mock connection's channel (not saved – the list comes from the API)
const mockChannel = (reconnectId, values) => ({
  id: reconnectId ?? `ch-${Date.now().toString(36)}`,
  status: 'connected',
  connectedAt: new Date().toISOString(),
  connectedBy: CURRENT_USER,
  agents: [],
  openConversations: 0,
  ...values,
})

// ---------- Real API: connected accounts ----------
// An overview account → a list row. Not in the API (rows hidden – GAP-CH10/11):
// connected date / by, open conversations. Paused accounts show as connected (GAP-CH13).
function toChannel(account, agentNames) {
  const platform = PLATFORM_FROM_CHANNEL[account.channel] ?? 'whatsapp'
  return {
    id: account.key,
    key: account.key,
    platform,
    // QR is the only WhatsApp method the API lists so far
    method: platform === 'whatsapp' ? 'qr' : platform,
    name: account.name,
    identifier: /^\d+$/.test(account.detail ?? '') ? `+${account.detail}` : (account.detail ?? ''),
    status: account.online ? 'connected' : 'disconnected',
    agents: agentNames,
  }
}

export async function getChannels(_params, { signal } = {}) {
  const { data } = await api.get('/api/agent_accounts/overview', null, { signal })
  const { accounts = [], agents = [], assignments = {} } = data
  const agentsOf = (key) => agents.filter((agent) => assignments[agent.uid]?.includes(key)).map((agent) => agent.name)
  return {
    channels: accounts.map((account) => toChannel(account, agentsOf(account.key))),
    checkedAt: new Date().toISOString(),
    // Mock – for the connect flows that have no API yet, and the widget page
    instagramAccounts: INSTAGRAM_ACCOUNTS,
    facebookPages: FACEBOOK_PAGES,
    cloudWebhook: CLOUD_WEBHOOK,
    widget: structuredClone(mockDb.widget),
    workspace: { slug: WORKSPACE_SLUG, name: WORKSPACE_NAME },
  }
}

export async function renameChannel(channel, name) {
  await renameAccount(channel.key, name)
  return { ...channel, name }
}

export async function disconnectChannel(channel) {
  await api.post('/api/omni_agents/account/delete', { key: channel.key, confirm: channel.name })
}

export function connectWhatsApp(method, { reconnectId, token } = {}) {
  if (method === 'cloud' && !String(token ?? '').trim().startsWith('EAA')) return fail('token')
  const source = { embedded: META_ACCOUNT, cloud: CLOUD_NUMBER }[method]
  const channel = mockChannel(reconnectId, {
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
  const channel = mockChannel(reconnectId, { platform, method: platform, accountId, name, identifier: name })
  return respond(channel, 900)
}

export function connectTelegram({ token, name, reconnectId }) {
  if (!TELEGRAM_TOKEN.test(token.trim())) return fail('token')
  const channel = mockChannel(reconnectId, {
    platform: 'telegram',
    method: 'telegram',
    name: name.trim() || TELEGRAM_BOT.name,
    identifier: TELEGRAM_BOT.identifier,
  })
  if (reconnectId && name.trim()) channel.name = name.trim()
  return respond(channel, 900)
}

export function saveWidget(widget) {
  mockDb.widget = structuredClone(widget)
  return respond(mockDb.widget, 400)
}

// ---------- Real API: WhatsApp QR ----------
// The instance id is made here: "<owner uid>_<8 random [a-z0-9]>"
function newInstanceId(ownerUid) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const random = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => chars[byte % chars.length]).join('')
  return `${ownerUid}_${random}`
}

export async function startQr(ownerUid) {
  const uniqueId = newInstanceId(ownerUid)
  await api.post('/api/qr/gen_qr', { title: 'WhatsApp', uniqueId })
  return uniqueId
}

export async function getQrInstance(uniqueId) {
  const { data } = await api.get('/api/qr/get_all')
  const instance = (data ?? []).find((item) => item.uniqueId === uniqueId)
  return instance ? { status: instance.status, qr: instance.qr, number: instance.number } : null
}

export async function renameAccount(key, label) {
  await api.post('/api/omni_agents/account/rename', { key, label })
}
