// =============================================================
// Agents API – Agent & Channel Management (Owner only)
// -------------------------------------------------------------
// Agents come from two calls:
//   /agent_accounts/overview → agents (uid, name, email, mobile) + assignments
//   /omni_agents/state       → per-agent settings, keyed by uid
//                              (limits, targets, show_name, custom list)
// Accounts are not mapped yet – no connected number to learn their shape
// from (Phase B), so the page shows its "no accounts" state.
// =============================================================
import { api } from '@/shared/api/apiClient'
import { MAX_ACCOUNTS_PER_AGENT } from './agents.mock'
import { formatMobile, toApiMobile } from './agents.utils'

export async function getAgents(_params, { signal } = {}) {
  const [overview, state] = await Promise.all([
    api.get('/api/agent_accounts/overview', null, { signal }),
    api.get('/api/omni_agents/state', null, { signal }),
  ])

  const { agents = [], assignments = {} } = overview.data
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
    accounts: [],
    // { agentId: [accountIds] }
    assignments: Object.fromEntries(agents.map((agent) => [agent.uid, assignments[agent.uid] ?? []])),
  }
}

// Resolves with { uid, emailed }. The response also holds a generated
// password – deliberately not passed on (decision GAP-A15).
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

export async function removeAgent(agentId) {
  await api.post('/api/omni_agents/agent/remove', { uid: agentId })
}
