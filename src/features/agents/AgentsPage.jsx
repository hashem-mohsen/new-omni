// =============================================================
// <AgentsPage /> – Agent & Channel Management (Figma "Agent Management")
// -------------------------------------------------------------
//   <TopBar />  Dashboard / Agents + 3-step <Stepper />
//               (Select agents → Assign channels → Review & save)
//   card: 01 agents (left)  |  02 channels & accounts (right, locked until
//                              an agent is picked)
//   <ActionBar />  "3 agents selected"  [Discard changes] [Review & save]
// Modals: edit agent, invite agent, pick customers, review changes, pause / delete account.
// <AgentsPage> loads the agents (API) and shows loading / error states;
// <AgentManagement> is the page itself – its state lives in
// useAgentManagement (saved vs draft assignments).
// Invite / edit / remove / "Review & save" call the API first and update the
// page on success. Leaving with unsaved assignments asks first (useUnsavedChanges).
// =============================================================
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Stepper from '@/shared/components/Stepper/Stepper'
import ActionBar from '@/shared/components/ActionBar/ActionBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import AgentList from './components/AgentList'
import AccountPanel from './components/AccountPanel'
import EditAgentModal from './components/EditAgentModal'
import InviteAgentModal from './components/InviteAgentModal'
import CustomerPickerModal from './components/CustomerPickerModal'
import ReviewModal from './components/ReviewModal'
import PauseAccountModal from './components/PauseAccountModal'
import DeleteAccountModal from './components/DeleteAccountModal'
import { useAgentManagement } from './useAgentManagement'
import * as agentsApi from './agents.api'
import { apiErrorText, formatMobile, matchesAgentTab, matchesQuery, toApiMobile } from './agents.utils'
import { MAX_ACCOUNTS_PER_AGENT } from './agents.mock'
import './Agents.scss'

const STEPS = ['select', 'assign', 'review']

function AgentsPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(agentsApi.getAgents)

  if (data) return <AgentManagement initial={data} />

  // Loading / error (no Figma state – decision GAP-B02)
  return (
    <div className="omni-agents">
      <div className="omni-agents__page">
        <TopBar breadcrumb={[{ label: t('agents.title') }]} title={t('agents.heading')} subtitle={t('agents.subtitle')} />
        <section className="omni-agents__card" aria-busy={!error}>
          <EmptyState
            icon={error ? 'alert-triangle' : 'users'}
            title={t(error ? 'agents.loadError' : 'agents.loading')}
            description={error ? apiErrorText(error, t) : undefined}
          >
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('agents.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      </div>
    </div>
  )
}

function AgentManagement({ initial }) {
  const { t } = useTranslation()
  const toast = useToast()
  const store = useAgentManagement(initial)
  const { agents, accounts, draft } = store

  const [selectedIds, setSelectedIds] = useState([])
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [accountFilter, setAccountFilter] = useState('all')
  const [editing, setEditing] = useState(null) // agent
  const [inviting, setInviting] = useState(false)
  const [picking, setPicking] = useState(null) // account
  const [reviewing, setReviewing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pausing, setPausing] = useState(null) // account
  const [deleting, setDeleting] = useState(null) // account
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

  const removeAgent = async (agent) => {
    if (!window.confirm(t('agents.confirmRemove', { name: agent.name }))) return
    try {
      await agentsApi.removeAgent(agent.id)
    } catch (error) {
      toast(apiErrorText(error, t), { tone: 'danger' })
      return
    }
    store.removeAgent(agent.id)
    setSelectedIds((ids) => ids.filter((id) => id !== agent.id))
    toast(t('agents.toast.removed', { name: agent.name }), { tone: 'neutral' })
  }

  // The modals show API errors themselves, so these let them throw
  const saveAgent = async (changes) => {
    await agentsApi.updateAgent(editing, changes)
    store.updateAgent(editing.id, { ...changes, phone: formatMobile(toApiMobile(changes.phone)) })
    setEditing(null)
    toast(t('agents.toast.updated', { name: changes.name }))
  }

  const invite = async (details) => {
    const { uid, emailed } = await agentsApi.inviteAgent(details)
    // Invited agents are always "custom" (exclusive to this client)
    store.addAgent({
      id: uid,
      custom: true,
      name: details.name,
      email: details.email,
      phone: formatMobile(toApiMobile(details.phone)),
      limit: details.limit ?? MAX_ACCOUNTS_PER_AGENT,
      target: null,
      showName: false,
    })
    setInviting(false)
    setTab('custom')
    // No invite email (e.g. SMTP not set up) – decisions GAP-A15 / GAP-B07
    if (emailed) toast(t('agents.toast.invited', { email: details.email }))
    else toast(t('agents.toast.invitedNoEmail', { name: details.name }), { tone: 'neutral' })
  }

  // ---------- account actions ----------
  // Pause asks first (reason + impact); Resume calls the API straight away
  const togglePause = async (account) => {
    if (!account.paused) {
      setPausing(account)
      return
    }
    try {
      await agentsApi.resumeAccount(account.id)
    } catch (error) {
      toast(apiErrorText(error, t), { tone: 'danger' })
      return
    }
    store.togglePause(account.id)
    toast(t('agents.toast.resumed', { name: account.name }))
  }

  // The modal shows API errors itself, so this lets them throw
  const pauseAccount = async (details) => {
    await agentsApi.pauseAccount(pausing.id, details)
    store.togglePause(pausing.id)
    toast(t('agents.toast.paused', { name: pausing.name }), { tone: 'neutral' })
    setPausing(null)
  }

  // The modal shows API errors itself, so this lets them throw
  const deleteAccount = async (confirm) => {
    await agentsApi.deleteAccount(deleting.id, confirm)
    store.deleteAccount(deleting.id)
    toast(t('agents.toast.deleted', { name: deleting.name }), { tone: 'neutral' })
    setDeleting(null)
  }

  // "Pause instead" in the delete dialog
  const pauseInstead = () => {
    setPausing(deleting)
    setDeleting(null)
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
  // Saved on the server first; on failure the modal stays open with the draft
  const saveAll = async () => {
    if (saving) return
    setSaving(true)
    try {
      await agentsApi.saveAssignments(draft, initial.vip)
    } catch (error) {
      toast(apiErrorText(error, t), { tone: 'danger' })
      return
    } finally {
      setSaving(false)
    }
    store.commit()
    setReviewing(false)
    toast(t('agents.toast.saved'))
  }

  const step = reviewing ? 2 : selectedIds.length ? 1 : 0
  const guard = useUnsavedChanges(store.changeCount > 0 && !saving)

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
              onDelete={setDeleting}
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
      {pausing && <PauseAccountModal account={pausing} onClose={() => setPausing(null)} onPause={pauseAccount} />}
      {deleting && (
        <DeleteAccountModal account={deleting} onClose={() => setDeleting(null)} onDelete={deleteAccount} onPauseInstead={pauseInstead} />
      )}
      {reviewing && (
        <ReviewModal
          changes={store.changes}
          changeCount={store.changeCount}
          accountName={accountName}
          saving={saving}
          onClose={() => setReviewing(false)}
          onSave={saveAll}
        />
      )}
      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default AgentsPage
