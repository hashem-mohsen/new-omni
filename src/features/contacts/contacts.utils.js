// =============================================================
// Contacts – pure helpers (no React)
// =============================================================
import { parsePhoneNumber } from 'react-phone-number-input/input'

export const TABS = ['all', 'vip', 'followup', 'unassigned']

export const fullName = (contact) => `${contact.firstName} ${contact.lastName}`.trim()

// "+971504128890" → "+971 50 412 8890". 10-digit national numbers use the
// Figma grouping "+20 112 016 2200" (the library would print "+20 11 20162200").
export function formatPhone(phone) {
  if (!phone) return ''
  const parsed = parsePhoneNumber(phone)
  if (!parsed) return phone
  const national = parsed.nationalNumber
  if (national.length === 10) {
    return `+${parsed.countryCallingCode} ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`
  }
  return parsed.formatInternational()
}

export const findById = (list, id) => list.find((item) => item.id === id) ?? null

export function matchesTab(contact, tab) {
  if (tab === 'vip') return contact.labels.includes('vip')
  if (tab === 'followup') return contact.labels.includes('followup')
  if (tab === 'unassigned') return !contact.agentId
  return true
}

// Name, phone (any spacing) or handle
export function matchesQuery(contact, query) {
  const text = query.trim().toLowerCase()
  if (!text) return true
  const digits = text.replace(/\D/g, '')
  return (
    fullName(contact).toLowerCase().includes(text) ||
    (contact.handle ?? '').toLowerCase().includes(text) ||
    (digits.length > 0 && (contact.phone ?? '').replace(/\D/g, '').includes(digits))
  )
}

// Another contact with the same number (null if none)
export const findDuplicate = (contacts, phone, exceptId) =>
  (phone && contacts.find((contact) => contact.id !== exceptId && contact.phone === phone)) || null

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

// Whole calendar days between a date and today (0 = today, 1 = yesterday)
export function daysAgo(iso) {
  const day = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((day(new Date()) - day(new Date(iso))) / 86_400_000)
}
