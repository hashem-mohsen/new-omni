// =============================================================
// Agent page helpers – pure functions (no React)
// =============================================================

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())

// 7–15 digits, spaces / dashes / brackets / leading + allowed
export function isValidPhone(value) {
  const digits = value.replace(/[\s\-()+]/g, '')
  return /^\d{7,15}$/.test(digits)
}

// The API stores mobiles as digits with the country code ("201001234567")
export const toApiMobile = (phone) => phone.replace(/\D/g, '')
export const formatMobile = (digits) => (digits ? `+${digits}` : '')

// User-facing text for a failed API call (ApiError). Status 0 = no response.
export const apiErrorText = (error, t) => (error?.status === 0 || !error?.message ? t('agents.errors.network') : error.message)

// Does an agent belong to a left-column tab?
export function matchesAgentTab(agent, tab, accountCount) {
  if (tab === 'custom') return agent.custom
  if (tab === 'assigned') return accountCount > 0
  if (tab === 'unassigned') return accountCount === 0
  return true
}

export const matchesQuery = (text, ...fields) => {
  const query = text.trim().toLowerCase()
  return !query || fields.some((field) => field?.toLowerCase().includes(query))
}

// Whole minutes since an ISO date (never negative)
export const minutesSince = (iso) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000))

// "2m ago" / "3h ago" / "Yesterday" / "4d ago" – translation keys + params
export function agoKey(minutes) {
  if (minutes < 60) return ['agents.customers.ago.minutes', { count: minutes }]
  if (minutes < 60 * 24) return ['agents.customers.ago.hours', { count: Math.floor(minutes / 60) }]
  if (minutes < 60 * 48) return ['agents.customers.ago.yesterday', {}]
  return ['agents.customers.ago.days', { count: Math.floor(minutes / 1440) }]
}
