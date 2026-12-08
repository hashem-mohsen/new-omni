// =============================================================
// Agents API – Agent & Channel Management (Owner only)
// -------------------------------------------------------------
// Agents come from two calls:
//   /agent_accounts/overview → agents (uid, name, email, mobile) + assignments
//   /omni_agents/state       → per-agent settings, keyed by uid
//                              (limits, targets, show_name, custom list, vip)
// Accounts (overview.accounts) are keyed by `key`, e.g. "qr:201286785201" –
// the same id assignments and saving use. Paused = state.accounts[key]
// .deactivated. Not mapped yet: `online` (GAP-C17).
// =============================================================
import { api } from '@/shared/api/apiClient'
import { MAX_ACCOUNTS_PER_AGENT } from './agents.mock'
import { PLATFORM_FROM_CHANNEL } from '@/features/channels/channels.utils'
import { formatMobile, toApiMobile } from './agents.utils'


// `settings` = state.accounts[key] (deactivated, reason…) – missing until changed.
// The number is shown as the API sends it, without "+" (Figma, GAP-C29).
function toAccount(account, settings) {
  return {
    id: account.key,
    name: account.name,
    address: account.detail ?? '',
    platform: PLATFORM_FROM_CHANNEL[account.channel] ?? 'whatsapp',
    paused: Boolean(settings?.deactivated),
  }
}

export async function getAgents(_params, { signal } = {}) {
  const [overview, state] = await Promise.all([
    api.get('/api/agent_accounts/overview', null, { signal }),
    api.get('/api/omni_agents/state', null, { signal }),
  ])

  const { agents = [], accounts = [], assignments = {} } = overview.data
  const settings = state.data
  const customIds = new Set((settings.custom ?? []).map((item) => item.uid))

  return {
    agents: agents.map((agent) => ({
      id: agent.uid,
      name: agent.name,
      email: agent.email,
      phone: formatMobile(agent.mobile),
      custom: customIds.has(agent.uid),
      limit: settings.limits?.[agent.uid] ?? null,
      target: settings.targets?.[agent.uid] ?? null,
      showName: Boolean(settings.show_name?.[agent.uid]),
    })),
    accounts: accounts.map((account) => toAccount(account, settings.accounts?.[account.key])),
    // { agentId: [accountIds] }
    assignments: Object.fromEntries(agents.map((agent) => [agent.uid, assignments[agent.uid] ?? []])),
    // Sent back unchanged when saving – VIP picks are not wired yet (step 5)
    vip: settings.vip ?? [],
  }
}

// "Review & save": the full mapping { agentUid: [account keys] } for every
// agent, so agents left out can't lose their accounts. Logged in
// /omni_agents/history (revertable). Resolves with { id, added, removed }.
export async function saveAssignments(assignments, vip) {
  const { data } = await api.post('/api/omni_agents/save_batch', { agents: assignments, vip })
  return data
}

// Resolves with { uid, emailed } – the agent sets a password from the
// invite email (the response holds no password).
export async function inviteAgent({ name, email, phone, limit }) {
  const { data } = await api.post('/api/omni_agents/invite', {
    name,
    email,
    mobile: toApiMobile(phone),
    limit: limit ?? MAX_ACCOUNTS_PER_AGENT,
    show_name: false,
  })
  return { uid: data.uid, emailed: Boolean(data.emailed) }
}

// The API replaces every field, so the settings the modal doesn't edit
// are sent back unchanged.
export async function updateAgent(agent, { name, phone }) {
  const body = {
    uid: agent.id,
    name,
    mobile: toApiMobile(phone),
    limit: agent.limit ?? MAX_ACCOUNTS_PER_AGENT,
    show_name: agent.showName,
  }
  if (agent.target !== null) body.sales_target = agent.target
  await api.post('/api/omni_agents/agent/update', body)
}

// WhatsApp group ids are longer than any phone number (E.164: max 15 digits)
const isGroupId = (mobile) => /^\d{16,}$/.test(mobile ?? '')

// Customers of one account, most recently active first, a page at a time
// (the API decides the page size – 8). `only` is not sent: its meaning is
// unknown (GAP-C22). Resolves with { total, page, size, rows }.
export async function getCustomers({ key, q, page }, { signal } = {}) {
  const { data } = await api.get('/api/omni_agents/customers', { key, q: q.trim(), page }, { signal })
  return {
    total: data.total ?? 0,
    page: data.page ?? page,
    size: data.size || 1,
    rows: (data.rows ?? []).map((row) => ({
      id: row.chat_id,
      name: row.name,
      group: isGroupId(row.mobile),
      phone: isGroupId(row.mobile) ? '' : formatMobile(row.mobile),
      lastAt: row.last_at,
    })),
  }
}

// What pausing / deleting an account affects:
// { agents: [names], chats, vip, canDelete }
export async function getAccountImpact({ key }, { signal } = {}) {
  const { data } = await api.get('/api/omni_agents/account/impact', { key }, { signal })
  return {
    agents: (data.agents ?? []).map((agent) => agent.name),
    chats: data.chats ?? 0,
    vip: data.vip ?? 0,
    canDelete: Boolean(data.canDelete),
  }
}

// Pause: `reason` is one of PAUSE_REASONS (saved in the history), `note` optional
export async function pauseAccount(key, { reason, note }) {
  await api.post('/api/omni_agents/account/deactivate', { key, reason, note: note.trim() })
}

export async function resumeAccount(key) {
  await api.post('/api/omni_agents/account/reactivate', { key })
}

// Deletes (disconnects) the account. `confirm` = the account name as typed
// (assumed – GAP-C33).
export async function deleteAccount(key, confirm) {
  await api.post('/api/omni_agents/account/delete', { key, confirm })
}

export async function removeAgent(agentId) {
  await api.post('/api/omni_agents/agent/remove', { uid: agentId })
}
