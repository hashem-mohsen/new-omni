// =============================================================
// Integrations helpers
//   TABS                 page tabs (?tab=…, decision I-28)
//   SETTINGS_FORMS       fields of the SMTP / MySQL / External API dialogs
//   AUTH_FIELDS          External API fields per authentication type (I-18)
//   validateSettings     required / port / e-mail / https checks
//   webhookStatus        active | disabled | failing (I-30)
//   displayUrl           "api.nileretail.com/omni/events" (no https://)
//   deliveryPayload      sample JSON body for the delivery details (I-23)
// =============================================================
export const TABS = ['apps', 'keys', 'webhooks']

export const ENCRYPTION_OPTIONS = ['tls', 'ssl', 'none']
export const SSL_OPTIONS = ['required', 'preferred', 'disabled']
export const AUTH_TYPES = ['none', 'bearer', 'basic', 'apiKey']

// field: { name, label? (other label key), type: 'text' | 'password' | 'select' | 'email' | 'number',
//          required, half (two per row), options, defaultValue, hint }
export const SETTINGS_FORMS = {
  smtp: {
    fields: [
      { name: 'host', label: 'smtpHost', required: true, half: true },
      { name: 'port', type: 'number', required: true, half: true, defaultValue: '587' },
      { name: 'username', required: true, half: true },
      { name: 'password', type: 'password', required: true, half: true },
      { name: 'encryption', type: 'select', options: ENCRYPTION_OPTIONS, defaultValue: 'tls' },
      { name: 'fromName', half: true },
      { name: 'fromEmail', type: 'email', half: true },
      { name: 'testEmail', type: 'email', required: true, hint: true },
    ],
    // fields marked with "!" when the test fails (I-15)
    authFields: ['username', 'password'],
  },
  mysql: {
    fields: [
      { name: 'host', required: true, half: true },
      { name: 'port', type: 'number', required: true, half: true, defaultValue: '3306' },
      { name: 'database', required: true },
      { name: 'username', required: true, half: true },
      { name: 'password', type: 'password', required: true, half: true },
      { name: 'notice' },
      { name: 'ssl', type: 'select', options: SSL_OPTIONS, defaultValue: 'required' },
    ],
    authFields: ['username', 'password'],
  },
  externalApi: {
    fields: [
      { name: 'name', required: true },
      { name: 'baseUrl', type: 'url', required: true },
      { name: 'auth', type: 'select', options: AUTH_TYPES, defaultValue: 'bearer' },
      { name: 'authFields' },
      { name: 'headers', optional: true },
    ],
    authFields: [],
  },
}

export const AUTH_FIELDS = {
  none: [],
  bearer: [{ name: 'token', type: 'password', required: true }],
  basic: [
    { name: 'username', required: true, half: true },
    { name: 'password', type: 'password', required: true, half: true },
  ],
  apiKey: [
    { name: 'headerName', required: true, half: true, placeholder: 'X-API-Key' },
    { name: 'headerValue', type: 'password', required: true, half: true },
  ],
}

const SECRET_TYPES = ['password']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The fields shown for the current values (External API depends on `auth`)
export function visibleFields(kind, values) {
  return SETTINGS_FORMS[kind].fields.flatMap((field) => (field.name === 'authFields' ? AUTH_FIELDS[values.auth] ?? [] : [field]))
}

export function initialValues(kind, settings) {
  const values = {}
  const all = [...SETTINGS_FORMS[kind].fields, ...Object.values(AUTH_FIELDS).flat()]
  all.forEach((field) => {
    if (field.name === 'notice' || field.name === 'authFields') return
    values[field.name] = settings?.[field.name] ?? field.defaultValue ?? ''
  })
  return values
}

// Returns { field: 'required' | 'port' | 'email' | 'https' }
// editing → a secret left empty keeps the saved one
export function validateSettings(kind, values, editing) {
  const errors = {}
  visibleFields(kind, values).forEach((field) => {
    if (field.name === 'notice') return
    const value = String(values[field.name] ?? '').trim()
    const secret = SECRET_TYPES.includes(field.type)
    if (!value) {
      if (field.required && !(secret && editing)) errors[field.name] = 'required'
      return
    }
    if (field.name === 'port' && !(/^\d+$/.test(value) && Number(value) > 0 && Number(value) < 65536)) errors[field.name] = 'port'
    else if (field.type === 'email' && !EMAIL.test(value)) errors[field.name] = 'email'
    else if (field.type === 'url' && !isHttpsUrl(value)) errors[field.name] = 'https'
  })
  return errors
}

export function isHttpsUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && Boolean(url.hostname)
  } catch {
    return false
  }
}

// ---------- Webhooks ----------
export function webhookStatus(webhook) {
  if (!webhook.enabled) return 'disabled'
  return webhook.deliveries[0]?.status >= 400 ? 'failing' : 'active'
}

export const WEBHOOK_TONES = { active: 'green', disabled: 'neutral', failing: 'red' }

export const displayUrl = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

export const isDelivered = (delivery) => delivery.status < 400

export function deliveryPayload(delivery, webhook) {
  const event = delivery.event === 'test' ? 'test.event' : delivery.event.replace(/[A-Z]/g, (letter) => `.${letter.toLowerCase()}`)
  return JSON.stringify(
    {
      id: `evt_${delivery.id}`,
      type: event,
      created_at: delivery.at,
      webhook_id: webhook.id,
      data: delivery.event === 'test' ? { message: 'This is a test event from OMNI.' } : { workspace: 'Nile Retail Group' },
    },
    null,
    2,
  )
}

// Masked key as in Figma: "omni_live_••••••••3f9a"
export const maskedKey = (last4) => `omni_live_${'•'.repeat(8)}${last4}`
