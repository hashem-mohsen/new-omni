// =============================================================
// Integrations – MOCK data (no integrations endpoints yet)
// -------------------------------------------------------------
//   APPS      the 7 app cards
//             { id, kind: 'google' | 'smtp' | 'mysql' | 'externalApi', status,
//               account?, settings?, connectedBy?, connectedAt?, lastUsedAt?, flows }
//             flows: [{ id, note }] – ids from automation.mock.js FLOWS
//   API_KEYS  { id, name, description, last4, createdBy, createdAt, lastUsedAt }
//   WEBHOOKS  { id, url, events, secret, enabled, createdAt, deliveries }
//             delivery: { id, event, at, status, ms, attempts }
//   WEBHOOK_EVENTS  events a webhook can send
//   GOOGLE_ACCOUNT  the account the mock Google sign-in returns (decision I-08)
// =============================================================
const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString()
const daysAgo = (days) => minutesAgo(days * 24 * 60)

export const GOOGLE_ACCOUNT = 'nile.ops@gmail.com'
export const CURRENT_USER = 'Sara Hassan'

export const WEBHOOK_EVENTS = ['newConversation', 'messageReceived', 'contactCreated', 'formSubmitted', 'taskCompleted']

export const APPS = [
  {
    id: 'googleSheets',
    name: 'Google Sheets',
    kind: 'google',
    status: 'connected',
    account: 'nile.ops@gmail.com',
    connectedBy: 'Sara Hassan',
    connectedAt: daysAgo(35),
    lastUsedAt: minutesAgo(70),
    flows: [
      { id: 'f2', note: 'quoteRow' },
      { id: 'f1', note: 'orderRow' },
    ],
  },
  {
    id: 'googleCalendar',
    name: 'Google Calendar',
    kind: 'google',
    status: 'connected',
    account: 'sales@nileretail.com',
    connectedBy: 'Amina Khalil',
    connectedAt: daysAgo(30),
    lastUsedAt: daysAgo(2),
    flows: [{ id: 'f6', note: 'bookingEvent' }],
  },
  { id: 'googleDrive', name: 'Google Drive', kind: 'google', status: 'disconnected', flows: [] },
  { id: 'googleDocs', name: 'Google Docs', kind: 'google', status: 'disconnected', flows: [] },
  {
    id: 'smtp',
    name: 'SMTP Email',
    kind: 'smtp',
    status: 'connected',
    settings: {
      host: 'smtp.nileretail.com',
      port: '587',
      username: 'notifications@nileretail.com',
      encryption: 'tls',
      fromName: 'Nile Retail',
      fromEmail: 'notifications@nileretail.com',
      testEmail: 'sara.hassan@nileretail.com',
    },
    connectedBy: 'Sara Hassan',
    connectedAt: daysAgo(40),
    lastUsedAt: minutesAgo(180),
    flows: [{ id: 'f6', note: 'confirmationEmail' }],
  },
  { id: 'mysql', name: 'MySQL', kind: 'mysql', status: 'disconnected', flows: [] },
  { id: 'externalApi', name: 'External APIs', kind: 'externalApi', status: 'disconnected', flows: [] },
]

export const API_KEYS = [
  { id: 'k1', name: 'Store backend', description: 'Server-to-server', last4: '3f9a', createdBy: 'Sara Hassan', createdAt: daysAgo(35), lastUsedAt: minutesAgo(20) },
  { id: 'k2', name: 'Reporting script', description: 'Read-only use', last4: 'a71c', createdBy: 'Yousef Karim', createdAt: daysAgo(30), lastUsedAt: daysAgo(17) },
]

export const WEBHOOKS = []
