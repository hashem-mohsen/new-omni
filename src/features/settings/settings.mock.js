// =============================================================
// Settings – MOCK data (no settings endpoints yet)
// -------------------------------------------------------------
//   WORKSPACE        General: name, url (sub-domain), language, direction,
//                    timeZone, dateFormat, logo (data URL or null)
//   LABEL_COLORS     the 8 swatches of "Create label" (decision S-07)
//   LABELS           { id, name, color, description, usedOn, createdBy }
//   MODULES          rows of the permissions table
//   ROLES            { id, name, description, members, type: default | custom,
//                      locked (Owner), subscription, permissions: { module: none | view | manage } }
//   NOTIFICATION_GROUPS / NOTIFICATIONS   events × In-app · Browser · Email
//   PLANS / CURRENT_PLAN / ORDERS          Subscription
//   CURRENT_USER     fallback for "Talk to sales" when the session has no user
// =============================================================
export const CURRENT_USER = { name: 'Sara Hassan', email: 'sara.hassan@nileretail.com' }

export const URL_SUFFIX = '.omni.app'

export const LANGUAGE_OPTIONS = ['en', 'ar']
export const DIRECTION_OPTIONS = ['ltr', 'rtl']
export const TIME_ZONES = [
  { id: 'Africa/Cairo', offset: '+02:00' },
  { id: 'Asia/Riyadh', offset: '+03:00' },
  { id: 'Asia/Dubai', offset: '+04:00' },
  { id: 'Asia/Amman', offset: '+03:00' },
  { id: 'Asia/Kuwait', offset: '+03:00' },
  { id: 'Asia/Qatar', offset: '+03:00' },
  { id: 'Europe/London', offset: '+00:00' },
  { id: 'UTC', offset: '+00:00' },
]
export const DATE_FORMATS = ['DD MMM YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']

export const WORKSPACE = {
  name: 'Nile Retail Group',
  url: 'nile-retail',
  language: 'en',
  direction: 'ltr',
  timeZone: 'Africa/Cairo',
  dateFormat: 'DD MMM YYYY',
  logo: null,
}

export const LABEL_COLORS = ['#D5A815', '#1F8F5A', '#B42318', '#1E3684', '#6E7FBF', '#8F7008', '#4B5476', '#0D2266']

export const LABELS = [
  { id: 'vip', name: 'VIP', color: '#D5A815', description: 'High-value customers routed to their VIP agent.', usedOn: 86, createdBy: 'Sara Hassan' },
  { id: 'interested', name: 'Interested Customer', color: '#1F8F5A', description: '', usedOn: 214, createdBy: 'Amina Khalil' },
  { id: 'followup', name: 'Needs Follow-up', color: '#B42318', description: 'Customers waiting for a reply or an update.', usedOn: 42, createdBy: 'Sara Hassan' },
  { id: 'quote', name: 'Quote Requested', color: '#1E3684', description: '', usedOn: 37, createdBy: 'Yousef Karim' },
]

export const MODULES = ['inbox', 'agents', 'contacts', 'tasks', 'calls', 'campaigns', 'automation', 'reports', 'channels']
export const ACCESS_LEVELS = ['none', 'view', 'manage']

const allModules = (level) => Object.fromEntries(MODULES.map((id) => [id, level]))
const only = (levels) => ({ ...allModules('none'), ...levels })

export const ROLES = [
  { id: 'owner', name: 'Owner', description: 'Full access, including subscription', members: 1, type: 'default', locked: true, subscription: true, permissions: allModules('manage') },
  { id: 'admin', name: 'Administrator', description: 'Manages channels, integrations and settings', members: 2, type: 'default', subscription: false, permissions: allModules('manage') },
  {
    id: 'supervisor',
    name: 'Supervisor',
    description: 'Assigns chats and monitors the team',
    members: 3,
    type: 'default',
    permissions: only({ inbox: 'manage', agents: 'manage', contacts: 'manage', tasks: 'manage', calls: 'view', campaigns: 'view', reports: 'view' }),
  },
  { id: 'sales', name: 'Sales agent', description: 'Handles assigned sales conversations', members: 8, type: 'default', permissions: only({ inbox: 'manage', contacts: 'manage', tasks: 'manage' }) },
  {
    id: 'support',
    name: 'Customer service agent',
    description: 'Handles assigned support conversations',
    members: 12,
    type: 'default',
    permissions: only({ inbox: 'manage', contacts: 'manage', tasks: 'manage', calls: 'manage' }),
  },
  { id: 'marketing', name: 'Marketing', description: 'Runs campaigns and automation', members: 4, type: 'custom', permissions: only({ campaigns: 'manage', automation: 'manage', reports: 'view' }) },
]

export const NOTIFICATION_CHANNELS = ['inApp', 'browser', 'email']
export const NOTIFICATION_GROUPS = [
  { id: 'conversations', events: ['assigned', 'newMessage', 'vipMessage'] },
  { id: 'tasks', events: ['taskAssigned', 'taskDue'] },
  { id: 'campaigns', events: ['campaign', 'channelDown', 'template'] },
]

const on = (inApp, browser, email) => ({ inApp, browser, email })
export const NOTIFICATIONS = {
  events: {
    assigned: on(true, true, false),
    newMessage: on(true, true, false),
    vipMessage: on(true, true, true),
    taskAssigned: on(true, false, true),
    taskDue: on(true, true, true),
    campaign: on(true, false, false),
    channelDown: on(true, true, true),
    template: on(true, false, true),
  },
  pauseOutsideHours: false,
}

export const PLANS = [
  { id: 'essentials', features: ['inbox', 'team', 'reporting'] },
  { id: 'growth', features: ['essentials', 'automation', 'campaigns', 'advancedReporting'] },
  { id: 'enterprise', features: ['growth', 'vipRouting', 'teamControls', 'onboarding'] },
]
export const CURRENT_PLAN = 'growth'

export const ORDERS = [
  { id: 'ORD-2026-0011', type: 'renewal', date: '2026-11-01', status: 'paid' },
  { id: 'ORD-2026-0010', type: 'agents', date: '2026-10-14', status: 'paid' },
  { id: 'ORD-2026-0007', type: 'renewal', date: '2026-08-01', status: 'paid' },
  { id: 'ORD-2026-0004', type: 'upgrade', date: '2026-05-03', status: 'paid' },
]

export const SALES_TOPICS = ['enterprise', 'essentials', 'limits', 'billing']
export const TEAM_SIZES = ['1-10', '11-25', '25-50', '50+']
