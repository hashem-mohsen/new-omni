// =============================================================
// Channels – constants and pure helpers
// =============================================================

// Figma order of the "Available channels" cards / "Connect a channel" list
export const PLATFORMS = ['whatsapp', 'instagram', 'messenger', 'telegram']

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

// ---------- QR picture (decorative, not scannable – C-12) ----------
const QR_SIZE = 25

// Small seeded random so the same code always draws the same picture
function seeded(seed) {
  let value = seed % 2147483647 || 1
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

const inFinder = (x, y) => {
  const corner = (cx, cy) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7
  return corner(0, 0) || corner(QR_SIZE - 7, 0) || corner(0, QR_SIZE - 7)
}

const nearFinder = (x, y) => (x < 8 && y < 8) || (x >= QR_SIZE - 8 && y < 8) || (x < 8 && y >= QR_SIZE - 8)

// → { size, cells: [[x, y], …] } – the three corner squares + random modules
export function qrCells(seed) {
  const random = seeded(seed)
  const cells = []
  for (let y = 0; y < QR_SIZE; y += 1) {
    for (let x = 0; x < QR_SIZE; x += 1) {
      if (inFinder(x, y)) {
        const dx = x < 7 ? x : x - (QR_SIZE - 7)
        const dy = y < 7 ? y : y - (QR_SIZE - 7)
        const ring = dx === 0 || dx === 6 || dy === 0 || dy === 6
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
        if (ring || core) cells.push([x, y])
      } else if (!nearFinder(x, y) && random() > 0.52) {
        cells.push([x, y])
      }
    }
  }
  return { size: QR_SIZE, cells }
}
