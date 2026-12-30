// =============================================================
// Settings › Push notifications – Firebase (FCM) settings + manual send
// The API keeps the 10 fcm_* fields (PN-01); the form uses the names
// without the prefix. Required: apiKey, projectId, messagingSenderId, appId,
// vapidKey, clientEmail, privateKey – the rest is optional (PN-02).
// =============================================================
import { validateEmail } from '@/features/auth/auth.validation'

// Firebase web app config (Project settings › General › Your apps)
export const WEB_CONFIG_FIELDS = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId', 'measurementId']
export const PUSH_FIELDS = [...WEB_CONFIG_FIELDS, 'vapidKey', 'clientEmail', 'privateKey']
export const REQUIRED_FIELDS = ['apiKey', 'projectId', 'messagingSenderId', 'appId', 'vapidKey', 'clientEmail', 'privateKey']

export const TITLE_MAX = 50

const text = (value) => (value === null || value === undefined ? '' : String(value))

export function toPushForm(settings) {
  return Object.fromEntries(PUSH_FIELDS.map((field) => [field, text(settings[`fcm_${field}`])]))
}

// The whole object back; the private key keeps its line breaks (PN-03)
export function toPushPayload(settings, values) {
  const fields = Object.fromEntries(PUSH_FIELDS.map((field) => [`fcm_${field}`, values[field].trim()]))
  return { ...settings, ...fields }
}

// A VAPID public key: base64url, usually 87 characters (PN-04)
const isVapidKey = (value) => /^[A-Za-z0-9_-]{80,}={0,2}$/.test(value)

export function pushErrors(values) {
  const errors = {}
  for (const field of REQUIRED_FIELDS) {
    if (!values[field].trim()) errors[field] = 'required'
  }
  if (!errors.vapidKey && !isVapidKey(values.vapidKey.trim())) errors.vapidKey = 'vapidInvalid'
  if (!errors.clientEmail && validateEmail(values.clientEmail)) errors.clientEmail = 'emailInvalid'
  if (!errors.privateKey && !values.privateKey.includes('PRIVATE KEY')) errors.privateKey = 'privateKeyInvalid'
  return errors
}

// Saved settings with every required field filled (PN-06)
export function isConfigured(settings) {
  const values = toPushForm(settings ?? {})
  return REQUIRED_FIELDS.every((field) => values[field].trim())
}

// Send form (PN-12)
export function notificationErrors({ title, message, link }) {
  const errors = {}
  if (!title.trim()) errors.title = 'titleRequired'
  else if (title.length > TITLE_MAX) errors.title = 'titleTooLong'
  if (!message.trim()) errors.message = 'messageRequired'
  const url = link.trim()
  if (url && !/^https:\/\/[^\s/$.?#].[^\s]*$/i.test(url)) errors.link = 'linkInvalid'
  return errors
}

// send_fcm_manul body – every subscriber (PN-10)
export function toSendPayload(subscribers, { title, message, link }) {
  return {
    audienceType: 'all',
    notification: { title: title.trim(), body: message.trim(), clickUrl: link.trim() },
    targetUsers: subscribers.map(({ uid, userName, userEmail, userType, token }) => ({ uid, userName, userEmail, userType, token })),
    tokens: subscribers.map((subscriber) => subscriber.token),
    totalRecipients: subscribers.length,
  }
}

// The server could not read the Firebase private key (PN-13)
export const isPrivateKeyFailure = (message) => /private key/i.test(String(message ?? ''))
