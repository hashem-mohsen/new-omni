// =============================================================
// Companies page helpers (pure functions – no React)
// =============================================================
import { toISODate } from '@/shared/utils/date'

export const COMPANY_TABS = ['all', 'onPlan', 'noPlan']
export const PAGE_SIZE = 25 // Figma "Rows per page 25"

// Plan pill colour by title (GAP-C08): Premium green · Platinum navy ·
// Trial amber · any other plan navy · no plan grey
const PLAN_TONES = { premium: 'green', platinum: 'indigo', trial: 'amber' }
export const planTone = (plan) => (plan ? (PLAN_TONES[plan.title.toLowerCase()] ?? 'indigo') : 'neutral')

export const isExpired = (company) => company.planExpire !== null && company.planExpire < Date.now()

// Tab + plan filter + search (name, email or mobile – GAP-C12)
export function filterCompanies(companies, { tab, planId, query }) {
  const text = query.trim().toLowerCase()
  const digits = text.replace(/\D/g, '')
  return companies.filter((company) => {
    if (tab === 'onPlan' && !company.plan) return false
    if (tab === 'noPlan' && company.plan) return false
    if (planId !== 'all' && company.plan?.id !== planId) return false
    if (!text) return true
    return (
      company.name.toLowerCase().includes(text) ||
      company.email.toLowerCase().includes(text) ||
      (digits !== '' && company.mobile.replace(/\D/g, '').includes(digits))
    )
  })
}

export function countByTab(companies) {
  const onPlan = companies.filter((company) => company.plan).length
  return { all: companies.length, onPlan, noPlan: companies.length - onPlan }
}

// plan_expire (ms) ↔ the date field ("YYYY-MM-DD", local)
export const expireToDate = (ms) => (ms ? toISODate(new Date(ms)) : '')
// A picked day keeps access until its end (GAP-C05)
export const dateToExpire = (date) => new Date(`${date}T23:59:59`).getTime()

// Every time zone the browser knows (GAP-C13) – the current one is kept
// even when the list doesn't have it
export function timezoneOptions(current) {
  const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  const list = current && !zones.includes(current) ? [current, ...zones] : zones
  return list.map((zone) => ({ value: zone, label: zone }))
}

// Form rules → admin.companies.errors.* key, or null
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MOBILE_PATTERN = /^\+?[\d\s]+$/

export function validateCompany({ name, email, mobile }) {
  const errors = {}
  if (!name.trim()) errors.name = 'nameRequired'
  if (!email.trim()) errors.email = 'emailRequired'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'emailInvalid'
  if (mobile.trim() && !MOBILE_PATTERN.test(mobile.trim())) errors.mobile = 'mobileInvalid'
  return errors
}
