// =============================================================
// Channels › WhatsApp – helpers for the three tabs
//   WHATSAPP_TABS            'signup' | 'logs' | 'qr-storage' (URL segment)
//   EMBED_FIELDS             the App credentials: get_web_pvt key + label key
//   missingEmbedFields(v)    → ['appId', …] empty required fields
//   isEmbedConfigured(raw)   all three credentials saved → "Configured"
//   filterLinkLogs(logs, { query, range, now })   search + date range (in the browser)
//   timeAgo(iso, locale, now) → "2 years ago" / "3 days ago"
//   QR_STORAGES              'local' | 'mysql' | 'mongodb'
// =============================================================

export const WHATSAPP_TABS = ['signup', 'logs', 'qr-storage']

export const EMBED_FIELDS = [
  { id: 'appId', key: 'embed_app_id' },
  { id: 'appSecret', key: 'embed_app_sec', secret: true },
  { id: 'configId', key: 'embed_app_config' },
]

export const QR_STORAGES = [
  { id: 'local', icon: 'folder' },
  { id: 'mysql', icon: 'database' },
  { id: 'mongodb', icon: 'database' },
]

const text = (value) => (value === null || value === undefined ? '' : String(value))

export function embedValues(raw) {
  return Object.fromEntries(EMBED_FIELDS.map((field) => [field.id, text(raw?.[field.key])]))
}

export function missingEmbedFields(values) {
  return EMBED_FIELDS.filter((field) => !values[field.id].trim()).map((field) => field.id)
}

export function isEmbedConfigured(raw) {
  return missingEmbedFields(embedValues(raw)).length === 0
}

const DAY = 24 * 60 * 60 * 1000

export function filterLinkLogs(logs, { query = '', range = 'all', now = Date.now() } = {}) {
  const search = query.trim().toLowerCase()
  const since = range === 'all' ? null : now - Number(range) * DAY
  return logs.filter((log) => {
    if (since !== null && (!log.createdAt || new Date(log.createdAt).getTime() < since)) return false
    if (!search) return true
    return [log.email, log.mobile, log.message].some((value) => value.toLowerCase().includes(search))
  })
}

// Same steps as the campaigns list: minutes → hours → days → weeks → months → years
export function timeAgo(iso, locale, now = Date.now()) {
  if (!iso) return '—'
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000))
  if (minutes < 60) return relative.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return relative.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  if (days < 7) return relative.format(-days, 'day')
  if (days < 30) return relative.format(-Math.round(days / 7), 'week')
  const months = Math.round(days / 30)
  if (months < 12) return relative.format(-months, 'month')
  return relative.format(-Math.max(1, Math.round(days / 365)), 'year')
}
