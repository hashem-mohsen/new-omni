// =============================================================
// Channels – MOCK data (no channels endpoints yet)
// -------------------------------------------------------------
//   CHANNELS   connected accounts (Figma "Channels — Default": 3)
//              { id, platform: 'whatsapp' | 'instagram' | 'messenger' | 'telegram',
//                name, identifier (phone / @handle / Page / @bot),
//                method: 'embedded' | 'qr' | 'cloud' | 'instagram' | 'messenger' | 'telegram',
//                status: 'connected' | 'disconnected', businessAccount?,
//                connectedAt, connectedBy, agents: [names], templates?, openConversations }
//   INSTAGRAM_ACCOUNTS / FACEBOOK_PAGES   what the mock Facebook sign-in returns (C-18)
//   QR_PROFILE · META_ACCOUNT · CLOUD_NUMBER · TELEGRAM_BOT   what the mock
//              WhatsApp / Telegram connections return
//   WIDGET     the website widget settings (Figma "Website widget — Setup")
// This list is separate from contacts.mock CHANNEL_ACCOUNTS until the API is
// ready (decision C-24).
// Names are workspace data – they come from the API as-is (not translated).
// =============================================================
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60_000).toISOString()

export const CURRENT_USER = 'Sara Hassan'
export const WORKSPACE_SLUG = 'nile-retail'
export const WORKSPACE_NAME = 'Nile Retail'

export const CHANNELS = [
  {
    id: 'ch-support',
    platform: 'whatsapp',
    name: 'Customer Support',
    identifier: '+971 4 555 0101',
    method: 'embedded',
    status: 'connected',
    businessAccount: 'Nile Retail — Support',
    connectedAt: '2026-10-03T09:30:00.000Z',
    connectedBy: 'Sara Hassan',
    agents: ['Arwa Mostafa', 'Amina Khalil', 'Yousef Karim', 'Maya Chen'],
    templates: 18,
    openConversations: 64,
  },
  {
    id: 'ch-sales',
    platform: 'whatsapp',
    name: 'Sales line',
    identifier: '+971 50 330 2210',
    method: 'qr',
    status: 'connected',
    businessAccount: null,
    connectedAt: daysAgo(41),
    connectedBy: 'Sara Hassan',
    agents: ['Daniel Brooks', 'Yousef Karim'],
    templates: 0,
    openConversations: 27,
  },
  {
    id: 'ch-instagram',
    platform: 'instagram',
    accountId: 'ig-nileretail',
    name: '@nileretail',
    identifier: '@nileretail',
    method: 'instagram',
    status: 'connected',
    connectedAt: daysAgo(58),
    connectedBy: 'Sara Hassan',
    agents: ['Maya Chen', 'Amina Khalil', 'Arwa Mostafa'],
    openConversations: 31,
  },
]

// Instagram business accounts linked to the signed-in Facebook profile
export const INSTAGRAM_ACCOUNTS = [
  { id: 'ig-nileretail', handle: '@nileretail', name: 'Nile Retail', initials: 'NR' },
  { id: 'ig-offers', handle: '@nileretail.offers', name: 'Nile Retail Offers', initials: 'NO' },
  { id: 'ig-kids', handle: '@nile.kids', name: 'Nile Kids', initials: 'NK' },
]

// Facebook Pages the signed-in profile manages (followers → "12.4K followers")
export const FACEBOOK_PAGES = [
  { id: 'fb-home', name: 'Nile Home', initials: 'NH', followers: 12_400 },
  { id: 'fb-outlet', name: 'Nile Outlet', initials: 'NO', followers: 3_100 },
  { id: 'fb-group', name: 'Nile Retail Group', initials: 'NG', followers: 28_000 },
]

// WhatsApp connections in the mock
export const QR_PROFILE = { identifier: '+971 50 330 2214', name: 'Nile Retail' }
export const META_ACCOUNT = { identifier: '+971 4 555 0177', businessAccount: 'Nile Retail — Support', name: 'Dubai Branch' }
export const CLOUD_NUMBER = { identifier: '+971 4 555 0190', businessAccount: 'Nile Retail — Cloud', name: 'Cloud line' }
export const TELEGRAM_BOT = { identifier: '@nile_support_bot', name: 'Nile Support Bot' }

// Webhook values shown on the Cloud API form (made by the server per workspace)
export const CLOUD_WEBHOOK = {
  callbackUrl: `https://hooks.omni.app/wa/${WORKSPACE_SLUG}/7f3a`,
  verifyToken: 'omni_vt_4b9e21c7',
}

export const WIDGET = {
  platforms: { whatsapp: true, instagram: true, messenger: false },
  greeting: 'Hi! 👋 How can we help? Choose how you’d like to chat with us.',
  color: 'navy',
  position: 'right',
}
