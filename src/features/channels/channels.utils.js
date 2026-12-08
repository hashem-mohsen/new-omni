// =============================================================
// Channels – constants and pure helpers
// =============================================================

// Figma order of the "Available channels" cards / "Connect a channel" list
export const PLATFORMS = ['whatsapp', 'instagram', 'messenger', 'telegram']

// API account `channel` → platform. Unknown channels count as WhatsApp until
// their names are known (decision GAP-C15). Also used by the Agents page.
export const PLATFORM_FROM_CHANNEL = { qr: 'whatsapp', whatsapp: 'whatsapp', telegram: 'telegram', instagram: 'instagram', messenger: 'messenger' }

// WhatsApp connection methods (Step 2 of 3) – `tag` is the tile text
export const WHATSAPP_METHODS = [
  { id: 'qr', tag: 'QR' },
  { id: 'embedded', tag: 'META' },
  { id: 'cloud', tag: 'API' },
]

// The dialog step each method / platform opens (also used for Reconnect – C-07)
export const STEP_FOR = { qr: 'qr', embedded: 'meta', cloud: 'cloud', instagram: 'pick', messenger: 'pick', telegram: 'telegram' }

// Widget: platforms it can show (Telegram is not in the widget – C-22)
export const WIDGET_PLATFORMS = ['whatsapp', 'instagram', 'messenger']

// Button colours a customer can pick for the widget. These are the widget's
// own values (sent to the embed script), not app theme colours.
export const WIDGET_COLORS = { navy: '#0D2266', gold: '#D5A815', ink: '#0B1538', green: '#1E8E5A' }

export const NAME_MAX = 60
export const GREETING_MAX = 160
export const QR_SECONDS = 60

// "7432118890:AAHf3kX9vQp2Lm8sTzR1yWc4NbE6uJd0gA" – bot id, ":", ~35 chars
export const TELEGRAM_TOKEN = /^\d{6,12}:[\w-]{30,40}$/

// Keeps "+971 4 555 0101" / "@nileretail" in order inside Arabic sentences
const LRI = String.fromCharCode(0x2066)
const PDI = String.fromCharCode(0x2069)
export const ltr = (value) => `${LRI}${value}${PDI}`

export const isConnected = (channel) => channel.status === 'connected'
export const channelsOf = (channels, platform) => channels.filter((channel) => channel.platform === platform)

// "Arwa Mostafa, Amina Khalil +2"
export function agentsSummary(agents, max = 2) {
  if (!agents.length) return null
  const shown = agents.slice(0, max).join(', ')
  return agents.length > max ? `${shown} +${agents.length - max}` : shown
}

// Account name on the "connected" step (C-13) / Rename (C-21)
export function nameError(name) {
  const value = name.trim()
  if (!value) return 'nameRequired'
  if (value.length > NAME_MAX) return 'nameTooLong'
  return null
}

// Cloud API form (C-16) – required, the two ids are digits only
export function cloudErrors(values) {
  const errors = {}
  for (const field of ['phoneNumberId', 'wabaId']) {
    const value = values[field].trim()
    if (!value) errors[field] = 'required'
    else if (!/^\d+$/.test(value)) errors[field] = 'digits'
  }
  if (!values.token.trim()) errors.token = 'required'
  return errors
}

export const widgetCode = (slug) => `<script src="https://widget.omni.app/w.js"\n  data-workspace="${slug}" async></script>`

export const sameWidget = (a, b) => JSON.stringify(a) === JSON.stringify(b)
