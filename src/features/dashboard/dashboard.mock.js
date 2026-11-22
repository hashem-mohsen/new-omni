// =============================================================
// TEMPORARY mock data for the dashboard (values from Figma).
// Replace with real API data later – sections receive these as props,
// so only DashboardPage.jsx changes.
// Labels are translation keys; names / workflow titles are user data.
// =============================================================

// Default date range (days) for the header picker
export const DEFAULT_RANGE = 30

// KPI cards. `format` picks the formatter (number | currency)
export const MOCK_KPIS = [
  { id: 'totalConversations', icon: 'message-square', value: 12842, delta: 12.5, trend: [9, 7, 8, 6, 3, 8, 6, 9] },
  { id: 'activeAutomations', icon: 'zap', value: 47, delta: 8.2, trend: [3, 4, 3, 5, 6, 5, 7, 8] },
  { id: 'activeTeamMembers', icon: 'users', value: 24, delta: 4.3, trend: [4, 5, 4, 6, 5, 7, 6, 8] },
  { id: 'totalSales', icon: 'bar-chart', value: 86420, delta: 16.8, format: 'currency', trend: [3, 4, 3, 6, 5, 7, 6, 8] },
]

// Connected channels. `tone` → IconTile color
export const MOCK_CHANNELS = [
  { id: 'whatsapp', letter: 'W', tone: 'green', conversations: 5842, connected: true },
  { id: 'telegram', letter: 'T', tone: 'blue', conversations: 3168, connected: true },
  { id: 'instagram', letter: 'I', tone: 'pink', conversations: 2476, connected: true },
  { id: 'messenger', letter: 'M', tone: 'indigo', conversations: 1356, connected: true },
]

// Workflow executions every 12 hours (day 0 = Monday, 0.5 = Monday 12:00).
// Shaped like the Figma chart – TEMPORARY, replace with real API data.
export const MOCK_AUTOMATION = {
  summary: { activeWorkflows: 47, successful: 8924, failed: 186, successRate: 97.9 },
  daily: [
    { day: 0, successful: 850, failed: 600 },
    { day: 0.5, successful: 1220, failed: 610 },
    { day: 1, successful: 1420, failed: 590 },
    { day: 1.5, successful: 1230, failed: 580 },
    { day: 2, successful: 1880, failed: 630 },
    { day: 2.5, successful: 2170, failed: 700 },
    { day: 3, successful: 1970, failed: 760 },
    { day: 3.5, successful: 1600, failed: 800 },
    { day: 4, successful: 1900, failed: 850 },
    { day: 4.5, successful: 2600, failed: 950 },
    { day: 5, successful: 2600, failed: 960 },
    { day: 5.5, successful: 2330, failed: 930 },
    { day: 6, successful: 3000, failed: 1000 },
  ],
}

// Recent activity. `type` → icon, tone and title (see RecentActivity.jsx)
export const MOCK_ACTIVITY = [
  { id: 1, type: 'newConversation', params: { phone: '+20 102 458 9137' }, minutesAgo: 2 },
  { id: 2, type: 'automationCompleted', params: { workflow: 'Lead qualification workflow' }, minutesAgo: 6 },
  { id: 3, type: 'conversationAssigned', params: { name: 'Layla Mahmoud' }, minutesAgo: 14 },
  { id: 4, type: 'saleCompleted', params: { amount: 1240, channel: 'Instagram' }, minutesAgo: 38 },
  { id: 5, type: 'automationFailed', params: { workflow: 'Re-engagement sequence', step: 4 }, minutesAgo: 72 },
]

// Team performance table. `color` → --omni-avatar-<color>
export const MOCK_TEAM = [
  { id: 1, name: 'Layla Mahmoud', role: 'salesSpecialist', color: 'purple', conversations: 486, sales: 18240, target: 92 },
  { id: 2, name: 'Omar Khaled', role: 'salesSpecialist', color: 'teal', conversations: 431, sales: 15880, target: 84 },
  { id: 3, name: 'Noor Adel', role: 'salesSpecialist', color: 'rose', conversations: 397, sales: 14620, target: 76 },
  { id: 4, name: 'Youssef Samir', role: 'salesSpecialist', color: 'green', conversations: 354, sales: 12480, target: 71 },
]
