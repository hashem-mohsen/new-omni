// =============================================================
// Inbox helpers – pure functions (no React), easy to test / reuse.
// =============================================================
import { PLATFORMS } from './inbox.mock'

// "whatsapp:support" → { platform, account }
export function findAccount(accountId) {
  for (const platform of PLATFORMS) {
    const account = platform.accounts.find((item) => item.id === accountId)
    if (account) return { platform, account }
  }
  return { platform: PLATFORMS[0], account: PLATFORMS[0].accounts[0] }
}

export const findPlatform = (platformId) => PLATFORMS.find((platform) => platform.id === platformId)

// "10:28" → a Date for today at 10:28
export function todayAt(clock) {
  const [hours, minutes] = clock.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

export function isToday(date) {
  return new Date(date).toDateString() === new Date().toDateString()
}

// Mock → app shape: every conversation gets `messages` + `activity` with real Dates
export function normalizeConversation(conversation) {
  const sentAt = new Date(Date.now() - conversation.minutesAgo * 60_000)
  const messages = conversation.messages
    ? conversation.messages.map((message) => ({ ...message, at: todayAt(message.at) }))
    : [{ id: 1, type: 'text', from: conversation.preview.from, text: conversation.preview.text, at: sentAt, read: true }]

  const activity = (conversation.activity ?? []).map(({ at, date, ...item }) => ({
    ...item,
    at: at ? todayAt(at) : new Date(date),
  }))

  return { ...conversation, messages, activity }
}

// The message shown as the list preview
export const lastMessage = (conversation) => conversation.messages[conversation.messages.length - 1]

// Text version of any message (file / audio → their label key)
export function messagePreview(message, t) {
  if (!message) return ''
  if (message.type === 'file') return message.file.name
  if (message.type === 'audio') return t('inbox.chat.voice')
  return message.text
}

// Does a conversation pass the current list filters?
export function matchesFilters(conversation, { query, platform, account, status }) {
  if (account !== 'all' && conversation.accountId !== account) return false
  if (platform !== 'all' && !conversation.accountId.startsWith(`${platform}:`)) return false
  if (status === 'unread' && !(conversation.unread > 0)) return false
  if (['open', 'pending', 'resolved'].includes(status) && conversation.status !== status) return false

  const text = query.trim().toLowerCase()
  if (!text) return true
  const haystack = [conversation.contact.name, conversation.contact.handle, lastMessage(conversation)?.text]
  return haystack.some((value) => value?.toLowerCase().includes(text))
}

// 0 → "now", 8 → "8m", 180 → "3h"
export function timeAgo(minutes, t) {
  if (minutes < 1) return t('inbox.time.now')
  if (minutes < 60) return t('inbox.time.minutes', { count: minutes })
  return t('inbox.time.hours', { count: Math.floor(minutes / 60) })
}

// 18 → "0:18"
export const formatDuration = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
