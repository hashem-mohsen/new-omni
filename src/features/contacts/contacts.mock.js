// =============================================================
// Contacts – mock data (Figma "Contacts") until the API is ready
// -------------------------------------------------------------
// Shapes match what contacts.api.js returns, so swapping the mock for real
// calls only touches that file.
//   contact.phone   E.164 ("+971504128890") or null (Instagram / Messenger users)
//   contact.handle  "@miles.chen" – shown under the name when there is no phone
//   contact.labels  label ids (LABELS)
//   contact.agentId agent id (AGENTS) or null = unassigned
//   times           ISO strings; "last interaction" is relative to now
// A contact's tasks are not here – they come from the shared tasks store.
// Names, label names and channel account names are workspace data – they come
// from the API as-is and are not translated.
// =============================================================

// Workspace agents – `open` = open conversations ("18 open" in Assign agent)
export const AGENTS = [
  { id: 'a1', name: 'Amina Khalil', title: 'VIP agent', open: 18 },
  { id: 'a2', name: 'Yousef Karim', title: 'Support agent', open: 14 },
  { id: 'a3', name: 'Daniel Brooks', title: 'Sales agent', open: 9 },
  { id: 'a4', name: 'Maya Chen', title: 'Support agent', open: 22 },
  { id: 'a5', name: 'Sara Hassan', title: 'Admin', open: 6 },
]

// Labels – `tone` colours the chip (amber = VIP, neutral = the rest)
export const LABELS = [
  { id: 'vip', name: 'VIP', tone: 'amber' },
  { id: 'interested', name: 'Interested Customer', tone: 'neutral' },
  { id: 'quote', name: 'Quote Requested', tone: 'neutral' },
  { id: 'followup', name: 'Needs Follow-up', tone: 'neutral' },
]

// Connected channel accounts – where new conversations start
export const CHANNEL_ACCOUNTS = [
  { id: 'wa-support', platform: 'whatsapp', name: 'Customer Support' },
  { id: 'wa-sales', platform: 'whatsapp', name: 'Sales' },
  { id: 'ig-main', platform: 'instagram', name: 'Nile Retail' },
  { id: 'fb-main', platform: 'messenger', name: 'Nile Retail' },
  { id: 'tg-main', platform: 'telegram', name: 'Nile Retail Bot' },
]

export const PLATFORMS = ['whatsapp', 'instagram', 'messenger', 'telegram']

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString()
// Today at hh:mm (for notes / conversations)
const todayAt = (hours, minutes = 0) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

export const CONTACTS = [
  {
    id: 'c1',
    firstName: 'Lena',
    lastName: 'Ortiz',
    phone: '+971504128890',
    handle: null,
    email: 'lena@northstar.co',
    company: 'Northstar Co.',
    channelAccountId: 'wa-support',
    labels: ['vip', 'interested'],
    agentId: 'a1',
    createdAt: '2026-10-03T10:00:00.000Z',
    lastInteractionAt: minutesAgo(2),
    notes: [
      {
        id: 'n1',
        text: 'Expanding the support team to 25 moderators. Wants to keep the existing WhatsApp number.',
        author: 'Amina Khalil',
        at: todayAt(14, 20),
        internal: true,
      },
      { id: 'n2', text: 'Prefers WhatsApp over email.', author: 'Sara Hassan', at: '2026-10-03T09:00:00.000Z', internal: false },
    ],
    conversations: [
      { id: 'v1', text: 'Great — OMNI keeps every conversation assigned as you grow.', at: todayAt(13, 5), routedTo: 'Amina Khalil', vip: true },
      { id: 'v2', text: 'Can we keep our existing WhatsApp number?', at: todayAt(12, 40) },
      { id: 'v3', text: 'Hi, I’d like to know more about your plans for larger teams.', at: '2026-10-03T09:30:00.000Z' },
    ],
  },
  {
    id: 'c2',
    firstName: 'Miles',
    lastName: 'Chen',
    phone: null,
    handle: '@miles.chen',
    email: '',
    company: '',
    channelAccountId: 'ig-main',
    labels: ['quote'],
    agentId: null,
    createdAt: '2026-10-12T08:00:00.000Z',
    lastInteractionAt: minutesAgo(6),
    notes: [],
    conversations: [{ id: 'v4', text: 'Can you send me a price list?', at: minutesAgo(6) }],
  },
  {
    id: 'c3',
    firstName: 'Amira',
    lastName: 'Hassan',
    phone: '+201120162200',
    handle: null,
    email: '',
    company: '',
    channelAccountId: 'wa-support',
    labels: ['followup'],
    agentId: 'a2',
    createdAt: '2026-09-21T08:00:00.000Z',
    lastInteractionAt: minutesAgo(14),
    notes: [],
    conversations: [{ id: 'v5', text: 'I’ll confirm the order tomorrow.', at: minutesAgo(14), routedTo: 'Yousef Karim' }],
  },
  {
    id: 'c4',
    firstName: 'Noah',
    lastName: 'Williams',
    phone: null,
    handle: null,
    email: '',
    company: '',
    channelAccountId: 'fb-main',
    labels: ['interested'],
    agentId: 'a3',
    createdAt: '2026-11-02T08:00:00.000Z',
    lastInteractionAt: minutesAgo(32),
    notes: [],
    conversations: [{ id: 'v6', text: 'Do you deliver to Alexandria?', at: minutesAgo(32), routedTo: 'Daniel Brooks' }],
  },
  {
    id: 'c5',
    firstName: 'Olivia',
    lastName: 'Martin',
    phone: '+966552104471',
    handle: null,
    email: '',
    company: '',
    channelAccountId: 'wa-sales',
    labels: ['vip'],
    agentId: 'a5',
    createdAt: '2026-08-15T08:00:00.000Z',
    lastInteractionAt: minutesAgo(60),
    notes: [],
    conversations: [{ id: 'v7', text: 'Thanks, received.', at: minutesAgo(60), routedTo: 'Sara Hassan', vip: true }],
  },
  {
    id: 'c6',
    firstName: 'Ethan',
    lastName: 'Anderson',
    phone: null,
    handle: '@ethan_a',
    email: '',
    company: '',
    channelAccountId: 'tg-main',
    labels: [],
    agentId: 'a4',
    createdAt: '2026-11-10T08:00:00.000Z',
    lastInteractionAt: minutesAgo(60 * 26),
    notes: [],
    conversations: [{ id: 'v8', text: 'Is the store open on Friday?', at: minutesAgo(60 * 26), routedTo: 'Maya Chen' }],
  },
  {
    id: 'c7',
    firstName: 'Sophia',
    lastName: 'Brown',
    phone: null,
    handle: '@sophia.b',
    email: '',
    company: '',
    channelAccountId: 'ig-main',
    labels: ['followup'],
    agentId: null,
    createdAt: '2026-11-18T08:00:00.000Z',
    lastInteractionAt: minutesAgo(60 * 30),
    notes: [],
    conversations: [{ id: 'v9', text: 'Waiting for your reply about the sizes.', at: minutesAgo(60 * 30) }],
  },
]

// Workspace totals (the list is one page of them) – Figma tab / filter counts
export const SUMMARY = {
  total: 1248,
  vip: 86,
  followup: 42,
  unassigned: 117,
  platforms: { whatsapp: 812, instagram: 236, messenger: 144, telegram: 56 },
}
