// =============================================================
// TEMPORARY mock data for the inbox (values from Figma).
// Replace with real API data later – InboxPage receives these and
// passes them down as props, so only the import there changes.
// Labels are translation keys; names, messages and account names are user data.
// =============================================================

// Platforms + their connected accounts (account ids are "<platform>:<slug>")
export const PLATFORMS = [
  {
    id: 'whatsapp',
    letter: 'W',
    accounts: [
      { id: 'whatsapp:main', name: 'Main Business' },
      { id: 'whatsapp:sales', name: 'Sales Team' },
      { id: 'whatsapp:support', name: 'Customer Support' },
    ],
  },
  {
    id: 'instagram',
    letter: 'I',
    accounts: [
      { id: 'instagram:main', name: 'Main Account' },
      { id: 'instagram:marketing', name: 'Marketing Account' },
    ],
  },
  {
    id: 'messenger',
    letter: 'M',
    accounts: [
      { id: 'messenger:support', name: 'Support Page' },
      { id: 'messenger:main', name: 'Main Page' },
    ],
  },
  {
    id: 'tiktok',
    letter: 'T',
    accounts: [{ id: 'tiktok:main', name: 'Main Account' }],
  },
]

// Server-side totals for the status chips (the list below is one page)
export const MOCK_TOTALS = { all: 1248, unread: 24, open: 86, pending: 18, resolved: 1120 }

// Signed-in agent (sender of outgoing messages / notes)
export const MOCK_AGENT = { name: 'Sara Hassan' }

// Olivia's full thread (Figma). `from`: customer | agent. `at`: "HH:MM" today.
const OLIVIA_MESSAGES = [
  { id: 1, from: 'customer', type: 'text', text: 'Hi! I placed an order on Monday, but the tracking page still says it hasn’t shipped yet.', at: '10:28' },
  { id: 2, from: 'customer', type: 'text', text: 'Order number is #NR-48291. Could you please check what’s happening?', at: '10:29' },
  { id: 3, from: 'agent', type: 'text', text: 'Hi Olivia! Thanks for reaching out. I’m checking the status with our fulfillment team now — one moment, please.', at: '10:31', read: true },
  { id: 4, from: 'agent', type: 'file', file: { name: 'Order_NR-48291.pdf', kind: 'PDF', size: '184 KB' }, at: '10:33', read: true },
  { id: 5, from: 'customer', type: 'audio', duration: 18, at: '10:36' },
  { id: 6, from: 'agent', type: 'text', text: 'Good news — your order has been packed and will be collected by the courier this afternoon. The tracking page should update by 6 PM.', at: '10:38', read: true },
  { id: 7, from: 'customer', type: 'text', text: 'Perfect, thank you! When should I expect it to arrive?', at: '10:40' },
]

// Conversations, newest first. `minutesAgo` → "2m" / "1h".
// `assignee` → initials chip; `color` → --omni-avatar-<color>.
// Threads without `messages` are built from the preview (see buildThread).
export const MOCK_CONVERSATIONS = [
  {
    id: 'c1',
    contact: {
      name: 'Olivia Martin',
      handle: 'olivia.martin',
      color: 'indigo',
      online: true,
      phone: '+1 (415) 555-0138',
      email: 'olivia.martin@example.com',
      customerId: 'CUS-018429',
      since: '2023-01-15',
      crmStatus: 'active',
      tags: ['VIP', 'Online shopper', 'North America'],
    },
    accountId: 'whatsapp:support',
    status: 'open',
    priority: true,
    unread: 2,
    assignee: 'Sara Hassan',
    minutesAgo: 2,
    messages: OLIVIA_MESSAGES,
    activity: [
      { id: 1, type: 'reopened', icon: 'clock', at: '10:28' },
      { id: 2, type: 'refundResolved', icon: 'check', date: '2025-02-12' },
      { id: 3, type: 'noteAdded', icon: 'file-text', date: '2025-01-28', params: { name: 'Sara' } },
    ],
  },
  {
    id: 'c2',
    contact: { name: 'Noah Williams', handle: 'noah.w', color: 'pink', since: '2024-03-02', crmStatus: 'lead', tags: ['New'] },
    accountId: 'instagram:main',
    status: 'pending',
    unread: 1,
    minutesAgo: 8,
    preview: { from: 'customer', text: 'I’m still waiting for an update on order #NR-48107.' },
  },
  {
    id: 'c3',
    contact: { name: 'Sophia Brown', handle: 'sophia.brown', color: 'sky', since: '2022-11-20', crmStatus: 'active', tags: ['Returning'] },
    accountId: 'messenger:support',
    status: 'open',
    unread: 0,
    assignee: 'Mona Kamel',
    minutesAgo: 24,
    preview: { from: 'agent', text: 'I’ve issued the refund. It should appear on your card within 3–5 business days.' },
  },
  {
    id: 'c4',
    contact: { name: 'Ethan Anderson', handle: 'ethan.anderson', color: 'emerald', since: '2024-06-09', crmStatus: 'active', tags: ['Online shopper'] },
    accountId: 'whatsapp:sales',
    status: 'open',
    unread: 4,
    minutesAgo: 42,
    preview: { from: 'customer', text: 'Can I change the delivery address?' },
  },
  {
    id: 'c5',
    contact: { name: 'Mia Thompson', handle: 'mia.t', color: 'ink', since: '2023-08-30', crmStatus: 'active', tags: [] },
    accountId: 'tiktok:main',
    status: 'resolved',
    unread: 0,
    assignee: 'Sara Hassan',
    minutesAgo: 60,
    preview: { from: 'customer', text: 'Thanks for your help yesterday.' },
  },
  {
    id: 'c6',
    contact: { name: 'Lucas Garcia', handle: 'lucas.garcia', color: 'orange', since: '2025-01-04', crmStatus: 'lead', tags: [] },
    accountId: 'instagram:marketing',
    status: 'pending',
    unread: 0,
    minutesAgo: 120,
    preview: { from: 'customer', text: 'Is this item available in size M?' },
  },
  {
    id: 'c7',
    contact: { name: 'Ava Rodriguez', handle: 'ava.rodriguez', color: 'violet', since: '2021-05-17', crmStatus: 'active', tags: ['VIP'] },
    accountId: 'messenger:main',
    status: 'open',
    unread: 0,
    assignee: 'Jana Lotfy',
    minutesAgo: 180,
    preview: { from: 'agent', text: 'Here is your tracking link.' },
  },
]
