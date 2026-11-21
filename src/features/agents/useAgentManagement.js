// =============================================================
// useAgentManagement – all state of the Agent & Channel page
// -------------------------------------------------------------
// Assignments live twice:
//   saved  – what the server has (after "Review & save")
//   draft  – what the user is editing (checkboxes write here)
// "Discard changes" copies saved → draft, "Save" copies draft → saved.
// Agent details, channels and customer picks save immediately (own modals).
// =============================================================
import { useMemo, useState } from 'react'
import { ACCOUNTS, AGENTS } from './agents.mock'

// { agentId: [accountIds] }
const toMap = (agents) => Object.fromEntries(agents.map((agent) => [agent.id, agent.accountIds]))

export function useAgentManagement() {
  const [agents, setAgents] = useState(() => AGENTS.map(({ id, name, email, phone, custom }) => ({ id, name, email, phone, custom })))
  const [accounts, setAccounts] = useState(ACCOUNTS)
  const [saved, setSaved] = useState(() => toMap(AGENTS))
  const [draft, setDraft] = useState(saved)
  // { accountId: { agentIds, customerIds } } – "specific customers" picks
  const [customerPicks, setCustomerPicks] = useState({})
  const [vipIds, setVipIds] = useState(() => new Set())

  // Accounts that have at least one agent (in the draft)
  const assigned = useMemo(() => new Set(Object.values(draft).flat()), [draft])

  // Per-agent differences between draft and saved
  const changes = useMemo(
    () =>
      agents
        .map((agent) => {
          const before = saved[agent.id] ?? []
          const after = draft[agent.id] ?? []
          return {
            agent,
            added: after.filter((id) => !before.includes(id)),
            removed: before.filter((id) => !after.includes(id)),
          }
        })
        .filter((change) => change.added.length || change.removed.length),
    [agents, saved, draft],
  )
  const changeCount = changes.reduce((sum, change) => sum + change.added.length + change.removed.length, 0)

  // Check / uncheck one account for every selected agent
  const setAccount = (accountId, on, agentIds) =>
    setDraft((current) => {
      const next = { ...current }
      agentIds.forEach((agentId) => {
        const list = next[agentId] ?? []
        next[agentId] = on ? [...new Set([...list, accountId])] : list.filter((id) => id !== accountId)
      })
      return next
    })

  const discard = () => setDraft(saved)
  const commit = () => setSaved(draft)

  const updateAgent = (id, changesToApply) =>
    setAgents((list) => list.map((agent) => (agent.id === id ? { ...agent, ...changesToApply } : agent)))

  const addAgent = (agent) => {
    setAgents((list) => [...list, agent])
    setSaved((map) => ({ ...map, [agent.id]: [] }))
    setDraft((map) => ({ ...map, [agent.id]: [] }))
  }

  const removeAgent = (id) => {
    setAgents((list) => list.filter((agent) => agent.id !== id))
    const without = (map) => Object.fromEntries(Object.entries(map).filter(([agentId]) => agentId !== id))
    setSaved(without)
    setDraft(without)
  }

  const togglePause = (accountId) =>
    setAccounts((list) => list.map((account) => (account.id === accountId ? { ...account, paused: !account.paused } : account)))

  const deleteAccount = (accountId) => {
    setAccounts((list) => list.filter((account) => account.id !== accountId))
    const without = (map) => Object.fromEntries(Object.entries(map).map(([agentId, ids]) => [agentId, ids.filter((id) => id !== accountId)]))
    setSaved(without)
    setDraft(without)
  }

  // From "Dubai · specific customers": the selected agents get the account,
  // limited to `customerIds` (empty list = the whole account).
  const assignCustomers = (accountId, agentIds, customerIds, vip) => {
    setAccount(accountId, true, agentIds)
    setCustomerPicks((picks) => ({ ...picks, [accountId]: { agentIds, customerIds } }))
    setVipIds(vip)
  }

  return {
    agents,
    accounts,
    draft,
    assigned,
    changes,
    changeCount,
    customerPicks,
    vipIds,
    setAccount,
    discard,
    commit,
    updateAgent,
    addAgent,
    removeAgent,
    togglePause,
    deleteAccount,
    assignCustomers,
  }
}
