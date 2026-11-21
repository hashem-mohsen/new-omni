// =============================================================
// <AgentsPage /> – Agent & Channel Management (Figma "Agent Management")
// -------------------------------------------------------------
//   <TopBar />  Dashboard / Agents + 3-step <Stepper />
//               (Select agents → Assign channels → Review & save)
//   card: 01 agents (left)  |  02 channels & accounts (right, locked until
//                              an agent is picked)
//   <ActionBar />  "3 agents selected"  [Discard changes] [Review & save]
// Modals: edit agent, invite agent, pick customers, review changes.
// State lives in useAgentManagement (saved vs draft assignments).
// =============================================================
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Stepper from '@/shared/components/Stepper/Stepper'
import ActionBar from '@/shared/components/ActionBar/ActionBar'
import Button from '@/shared/components/Button/Button'
import { useToast } from '@/shared/components/Toast/toastStore'
import AgentList from './components/AgentList'
import AccountPanel from './components/AccountPanel'
import EditAgentModal from './components/EditAgentModal'
import InviteAgentModal from './components/InviteAgentModal'
import CustomerPickerModal from './components/CustomerPickerModal'
import ReviewModal from './components/ReviewModal'
import { useAgentManagement } from './useAgentManagement'
import { matchesAgentTab, matchesQuery } from './agents.utils'
import './Agents.scss'

const STEPS = ['select', 'assign', 'review']

function AgentsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const store = useAgentManagement()
  const { agents, accounts, draft } = store

  const [selectedIds, setSelectedIds] = useState([])
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [accountFilter, setAccountFilter] = useState('all')
  const [editing, setEditing] = useState(null) // agent
  const [inviting, setInviting] = useState(false)
  const [picking, setPicking] = useState(null) // account
  const [reviewing, setReviewing] = useState(false)
  const searchRef = useRef(null)

  const counts = useMemo(() => Object.fromEntries(agents.map((agent) => [agent.id, draft[agent.id]?.length ?? 0])), [agents, draft])
  const visibleAgents = agents.filter(
    (agent) => matchesAgentTab(agent, tab, counts[agent.id]) && matchesQuery(query, agent.name, agent.email),
  )
  const selectedAgents = agents.filter((agent) => selectedIds.includes(agent.id))
  const accountName = (id) => {
    const account = accounts.find((item) => item.id === id)
    return account ? `${account.name} · ${t(`agents.platforms.${account.platform}`)}` : id
  }

  const toggleAgent = (id, on) => setSelectedIds((ids) => (on ? [...ids, id] : ids.filter((item) => item !== id)))

  // ---------- agent actions ----------
  const viewAccounts = (agent) => {
    setSelectedIds([agent.id])
    setAccountFilter('assigned')
  }

  const removeAgent = (agent) => {
    if (!window.confirm(t('agents.confirmRemove', { name: agent.name }))) return
    store.removeAgent(agent.id)
    setSelectedIds((ids) => ids.filter((id) => id !== agent.id))
    toast(t('agents.toast.removed', { name: agent.name }), { tone: 'neutral' })
  }

  const saveAgent = (changes) => {
    store.updateAgent(editing.id, changes)
    setEditing(null)
    toast(t('agents.toast.updated', { name: changes.name }))
  }

  const invite = (details) => {
    store.addAgent({ id: crypto.randomUUID(), custom: true, name: details.name, email: details.email, phone: details.phone })
    setInviting(false)
    setTab('custom')
    toast(t('agents.toast.invited', { email: details.email }))
  }

  // ---------- account actions ----------
  const togglePause = (account) => {
    store.togglePause(account.id)
    toast(t(account.paused ? 'agents.toast.resumed' : 'agents.toast.paused', { name: account.name }), { tone: 'neutral' })
  }

  const deleteAccount = (account) => {
    if (!window.confirm(t('agents.confirmDelete', { name: account.name }))) return
    store.deleteAccount(account.id)
    toast(t('agents.toast.deleted', { name: account.name }), { tone: 'neutral' })
  }

  const openCustomers = (account) => {
    if (selectedIds.length === 0) return
    setPicking(account)
  }

  const saveCustomers = (customerIds, vip) => {
    store.assignCustomers(picking.id, selectedIds, customerIds, vip)
    setPicking(null)
    toast(
      customerIds.length
        ? t('agents.toast.customers', { count: customerIds.length, name: picking.name })
        : t('agents.toast.wholeAccount', { name: picking.name }),
    )
  }

  // ---------- save flow ----------
  const saveAll = () => {
    store.commit()
    setReviewing(false)
    toast(t('agents.toast.saved'))
  }

  const step = reviewing ? 2 : selectedIds.length ? 1 : 0

  return (
    <div className="omni-agents">
      <div className="omni-agents__page">
        <TopBar
          breadcrumb={[{ label: t('agents.title') }]}
          title={t('agents.heading')}
          subtitle={t('agents.subtitle')}
          actions={<Stepper label={t('agents.stepsLabel')} steps={STEPS.map((id) => t(`agents.steps.${id}`))} current={step} />}
        />

        <section className="omni-agents__card" aria-label={t('agents.heading')}>
          <div className="omni-agents__body">
            <AgentList
              agents={visibleAgents}
              counts={counts}
              selectedIds={selectedIds}
              onToggle={toggleAgent}
              tab={tab}
              onTabChange={setTab}
              query={query}
              onQueryChange={setQuery}
              searchRef={searchRef}
              onEdit={setEditing}
              onViewAccounts={viewAccounts}
              onRemove={removeAgent}
              onInvite={() => setInviting(true)}
            />
            <AccountPanel
              accounts={accounts}
              draft={draft}
              assigned={store.assigned}
              selectedIds={selectedIds}
              filter={accountFilter}
              onFilterChange={setAccountFilter}
              onToggle={(accountId, on) => store.setAccount(accountId, on, selectedIds)}
              onViewCustomers={openCustomers}
              onPause={togglePause}
              onDelete={deleteAccount}
              onCreateChannel={() => toast(t('agents.toast.channelSoon'), { tone: 'neutral' })}
              onChooseAgents={() => searchRef.current?.focus()}
            />
          </div>
        </section>
      </div>

      <ActionBar
        title={t('agents.footer.selected', { count: selectedIds.length })}
        subtitle={store.changeCount ? t('agents.footer.unsaved', { count: store.changeCount }) : t('agents.footer.saved')}
      >
        <Button onClick={store.discard} disabled={!store.changeCount}>
          {t('agents.footer.discard')}
        </Button>
        <Button variant="primary" onClick={() => setReviewing(true)} disabled={!store.changeCount}>
          {t('agents.footer.review')}
        </Button>
      </ActionBar>

      {editing && (
        <EditAgentModal agent={editing} accountCount={counts[editing.id] ?? 0} onClose={() => setEditing(null)} onSave={saveAgent} />
      )}
      {inviting && <InviteAgentModal agents={agents} onClose={() => setInviting(false)} onInvite={invite} />}
      {picking && (
        <CustomerPickerModal
          account={picking}
          agents={selectedAgents}
          pick={store.customerPicks[picking.id]}
          vipIds={store.vipIds}
          onClose={() => setPicking(null)}
          onSave={saveCustomers}
        />
      )}
      {reviewing && (
        <ReviewModal
          changes={store.changes}
          changeCount={store.changeCount}
          accountName={accountName}
          onClose={() => setReviewing(false)}
          onSave={saveAll}
        />
      )}
    </div>
  )
}

export default AgentsPage
