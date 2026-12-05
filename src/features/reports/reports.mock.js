// =============================================================
// Reports – mock data (Figma "Reports") until the API is ready
// -------------------------------------------------------------
//   BASE_KPIS    the figures of a 30-day range (other ranges are scaled)
//   AGENTS       agent performance (30 days) + what the drawer shows:
//                accounts handled and open conversations (`at` = last message)
//   dailyVolume(date) → { received, sent } – deterministic per day, so the
//                chart doesn't change between renders
// Names, account names and handles are workspace data – not translated.
// =============================================================
import { fromISODate } from '@/shared/utils/date'

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString()

export const BASE_KPIS = {
  activeConversations: { value: 128, delta: 12 },
  completedTasks: { value: 27, dueToday: 9 },
  whatsappAccounts: { value: 2, needsAttention: 0 },
  messages: { delta: 8.6 },
}

// role: seniorModerator | moderator (reports.roles.*) · status: online | capacity | away
export const AGENTS = [
  {
    id: 'a1',
    name: 'Amina Khalil',
    role: 'seniorModerator',
    vip: true,
    assigned: 18,
    open: 6,
    completed: 9,
    status: 'online',
    accounts: [
      { id: 'ac1', name: 'Customer Support', platform: 'whatsapp', chats: 12 },
      { id: 'ac2', name: 'Nile VIP Line — UAE', platform: 'whatsapp', chats: 4, vip: true },
      { id: 'ac3', name: '@nileretail', platform: 'instagram', chats: 2 },
    ],
    conversations: [
      { id: 'c1', name: 'Lena Ortiz', platform: 'whatsapp', vip: true, at: minutesAgo(2) },
      { id: 'c2', name: 'Amira Hassan', platform: 'whatsapp', at: minutesAgo(14) },
      { id: 'c3', name: 'Olivia Martin', platform: 'whatsapp', at: minutesAgo(60) },
    ],
  },
  {
    id: 'a2',
    name: 'Maya Chen',
    role: 'moderator',
    assigned: 22,
    open: 9,
    completed: 7,
    status: 'capacity',
    accounts: [
      { id: 'ac1', name: 'Customer Support', platform: 'whatsapp', chats: 15 },
      { id: 'ac4', name: 'Nile Retail', platform: 'messenger', chats: 7 },
    ],
    conversations: [
      { id: 'c4', name: 'Karim Adel', platform: 'whatsapp', at: minutesAgo(5) },
      { id: 'c5', name: 'Sophie Laurent', platform: 'messenger', at: minutesAgo(22) },
      { id: 'c6', name: 'Omar Nasser', platform: 'whatsapp', at: minutesAgo(41) },
    ],
  },
  {
    id: 'a3',
    name: 'Yousef Karim',
    role: 'moderator',
    assigned: 14,
    open: 4,
    completed: 6,
    status: 'online',
    accounts: [
      { id: 'ac5', name: 'Sales line', platform: 'whatsapp', chats: 10 },
      { id: 'ac3', name: '@nileretail', platform: 'instagram', chats: 4 },
    ],
    conversations: [
      { id: 'c7', name: 'Hana Saeed', platform: 'instagram', at: minutesAgo(9) },
      { id: 'c8', name: 'Tariq Aziz', platform: 'whatsapp', at: minutesAgo(95) },
    ],
  },
  {
    id: 'a4',
    name: 'Daniel Brooks',
    role: 'moderator',
    assigned: 9,
    open: 2,
    completed: 5,
    status: 'away',
    accounts: [{ id: 'ac6', name: 'Nile Retail', platform: 'telegram', chats: 9 }],
    conversations: [{ id: 'c9', name: 'Salma Farouk', platform: 'telegram', at: minutesAgo(180) }],
  },
]

// Same numbers for the same day: a small hash of the date
export function dailyVolume(date) {
  const seed = [...date].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7)
  const weekday = fromISODate(date).getDay()
  const weekend = weekday === 5 || weekday === 6
  const received = Math.round((weekend ? 320 : 470) + (seed % 230))
  return { received, sent: Math.round(received * (0.55 + (seed % 15) / 100)) }
}
