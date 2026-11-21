// =============================================================
// Campaign rules – pure functions (Figma C · Campaign statuses)
// -------------------------------------------------------------
// Moderators never set status by hand. It is derived from
// completeness + dates:
//   draft      saved but not ready (missing details, accounts or agents),
//              or explicitly saved as a draft from the wizard
//   upcoming   ready, start date after today
//   active     today is inside the campaign dates   (gold = "live now")
//   completed  end date has passed
// =============================================================
import { daysBetween, today } from '@/shared/utils/date'
import { ACCOUNTS, AGENTS, CAMPAIGN_TYPES, PLATFORM_ORDER } from './campaigns.mock'

export const STATUSES = ['active', 'upcoming', 'draft', 'completed']

// How each status looks (shared by the table, wizard summary and review)
export const STATUS_STYLE = {
  draft: { tone: 'neutral', icon: 'pencil', dashed: true },
  upcoming: { tone: 'blue', icon: 'clock' },
  active: { tone: 'amber', dot: true },
  completed: { tone: 'neutral', icon: 'check' },
}

export const findType = (typeId) => CAMPAIGN_TYPES.find((type) => type.id === typeId) ?? CAMPAIGN_TYPES.at(-1)
export const findAccount = (id) => ACCOUNTS.find((account) => account.id === id)
export const findAgent = (id) => AGENTS.find((agent) => agent.id === id)

export const hasValidDates = (campaign) =>
  Boolean(campaign.startDate && campaign.endDate && campaign.endDate >= campaign.startDate)

// Step 1 validation → { field: errorKey } (empty object = valid)
export const NAME_MAX = 60
export function detailsErrors(campaign) {
  const errors = {}
  if (!campaign.name?.trim()) errors.name = 'nameRequired'
  if (!campaign.type) errors.type = 'typeRequired'
  if (!campaign.startDate) errors.startDate = 'startRequired'
  if (!campaign.endDate) errors.endDate = 'endRequired'
  else if (campaign.startDate && campaign.endDate < campaign.startDate) errors.endDate = 'endBeforeStart'
  return errors
}

export const isComplete = (campaign) =>
  Boolean(campaign.name?.trim() && campaign.type && hasValidDates(campaign) && campaign.accountIds.length && campaign.agentIds.length)

// Status from dates only (wizard summary: "what it will be once created")
export function dateStatus(campaign, now = today()) {
  if (!hasValidDates(campaign)) return null
  if (now < campaign.startDate) return 'upcoming'
  if (now > campaign.endDate) return 'completed'
  return 'active'
}

export function getStatus(campaign, now = today()) {
  if (campaign.draft || !isComplete(campaign)) return 'draft'
  return dateStatus(campaign, now)
}

// Inclusive length: Nov 20 → Nov 30 = 11 days
export const durationDays = (campaign) => daysBetween(campaign.startDate, campaign.endDate) + 1

// 0–100: how much of an active campaign has passed
export function elapsedPercent(campaign, now = today()) {
  return ((daysBetween(campaign.startDate, now) + 1) / durationDays(campaign)) * 100
}

// Accounts grouped by platform, in a fixed platform order:
// [{ platform: 'whatsapp', accounts: [...] }, …]
export function groupByPlatform(accountIds) {
  const accounts = accountIds.map(findAccount).filter(Boolean)
  return PLATFORM_ORDER.map((platform) => ({
    platform,
    accounts: accounts.filter((account) => account.platform === platform),
  })).filter((group) => group.accounts.length > 0)
}

// Agents who already handle at least one of the accounts
export const suggestedAgents = (accountIds) =>
  AGENTS.filter((agent) => agent.accountIds.some((id) => accountIds.includes(id)))

// Selected accounts that no selected agent handles
export function uncoveredAccounts(accountIds, agentIds) {
  const handled = new Set(agentIds.flatMap((id) => findAgent(id)?.accountIds ?? []))
  return accountIds.filter((id) => !handled.has(id)).map(findAccount).filter(Boolean)
}

// Active campaigns (other than `exceptId`) already using each account:
// Map(accountId → campaign name) – shows "In 11.11 Flash Sale" badges
export function accountsInActiveCampaigns(campaigns, exceptId) {
  const map = new Map()
  campaigns
    .filter((campaign) => campaign.id !== exceptId && getStatus(campaign) === 'active')
    .forEach((campaign) => campaign.accountIds.forEach((id) => map.has(id) || map.set(id, campaign.name)))
  return map
}

// Copy a campaign as a new draft. `nextYear` shifts the dates by one year
// ("Duplicate for next year" on completed campaigns).
export function duplicateCampaign(campaign, copyLabel, { nextYear = false } = {}) {
  // "2025-11-21" → "2026-11-21"
  const shift = (value) => (value && nextYear ? `${Number(value.slice(0, 4)) + 1}${value.slice(4)}` : value)
  return {
    ...campaign,
    id: crypto.randomUUID(),
    name: nextYear ? campaign.name.replace(/\d{4}/, (year) => Number(year) + 1) : `${campaign.name} ${copyLabel}`,
    startDate: shift(campaign.startDate),
    endDate: shift(campaign.endDate),
    draft: true,
  }
}
