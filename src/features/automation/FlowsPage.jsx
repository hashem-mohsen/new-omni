// =============================================================
// <FlowsPage /> – Figma "Automation · Flows" (Default · Empty state ·
//   Row actions · Delete flow · Create flow (choose how) · Create with AI)
//   <TopBar /> (Dashboard / Automation / Flows + "Create flow"), then one card:
//   toolbar: All · Active · Paused · Draft (counts) | search · All triggers
//   table: Flow (icon · name · description) | Trigger | Channel |
//          Last edited (day · by …) | Status | Edit · ⋯
// Row menu: Edit flow · Rename · Duplicate · Pause / Resume (not for drafts,
//   decision GAP-03) | Delete flow (confirm).
// "Create flow" → choose how: scratch → editor · template → Template library
//   (External event tab, GAP-08) · AI → describe dialog.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import AutomationList from './components/AutomationList'
import { AutomationEmpty, AutomationLoading, ChannelLabel, EditedCell, NameCell, StatusPill } from './components/AutomationParts'
import CreateChoiceDialog from './components/CreateChoiceDialog'
import AiDraftDialog from './components/AiDraftDialog'
import { useItemActions } from './components/useItemActions'
import { useAutomation } from './automationStore'
import { FLOW_TABS, TRIGGERS, automationBreadcrumb, matchesQuery } from './automation.utils'
import '@/features/contacts/Contacts.scss'
import './Automation.scss'

function FlowsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const automation = useAutomation()
  const actions = useItemActions('flows')
  const { flows } = automation

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [trigger, setTrigger] = useState('all')
  const [dialog, setDialog] = useState(null) // 'choose' | 'ai'

  const triggerOf = (flow) => flow.tree?.trigger ?? 'conversation'
  const rows = flows.filter((flow) => (tab === 'all' || flow.status === tab) && (trigger === 'all' || triggerOf(flow) === trigger) && matchesQuery(flow, query))
  const counts = Object.fromEntries(FLOW_TABS.map((key) => [key, key === 'all' ? flows.length : flows.filter((flow) => flow.status === key).length]))
  // TEMPORARY: /automation/flows?demo=empty previews the first-time state
  const isEmpty = automation.ready && (flows.length === 0 || params.get('demo') === 'empty')

  const open = (flow) => navigate(`/automation/flows/${flow.id}`)

  const startWith = (choice) => {
    if (choice === 'scratch') navigate('/automation/flows/new')
    else if (choice === 'template') navigate('/automation/templates?tab=event')
    else return setDialog('ai')
    setDialog(null)
  }

  const menuItems = (flow) => [
    { id: 'edit', label: t('automation.flows.actions.edit'), onSelect: () => open(flow) },
    { id: 'rename', label: t('automation.flows.actions.rename'), onSelect: () => actions.rename(flow) },
    { id: 'duplicate', label: t('automation.flows.actions.duplicate'), onSelect: () => actions.duplicate(flow) },
    ...(flow.status === 'active' ? [{ id: 'pause', label: t('automation.flows.actions.pause'), onSelect: () => actions.setStatus(flow, 'paused') }] : []),
    ...(flow.status === 'paused' ? [{ id: 'resume', label: t('automation.flows.actions.resume'), onSelect: () => actions.setStatus(flow, 'active') }] : []),
    { id: 'delete', divider: true, danger: true, label: t('automation.flows.actions.delete'), onSelect: () => actions.remove(flow) },
  ]

  const columns = [
    {
      key: 'flow',
      header: t('automation.flows.table.flow'),
      width: '30%',
      rowHeader: true,
      render: (flow) => <NameCell name={flow.name} sub={flow.description} onOpen={() => open(flow)} />,
    },
    {
      key: 'trigger',
      header: t('automation.flows.table.trigger'),
      width: '16%',
      render: (flow) => <span className="omni-automation-cell__value">{t(`automation.triggers.${triggerOf(flow)}`)}</span>,
    },
    { key: 'channel', header: t('automation.flows.table.channel'), width: '15%', render: (flow) => <ChannelLabel channel={flow.channel} /> },
    { key: 'edited', header: t('automation.flows.table.edited'), width: '15%', render: (flow) => <EditedCell item={flow} /> },
    { key: 'status', header: t('automation.flows.table.status'), width: '11%', render: (flow) => <StatusPill status={flow.status} /> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('automation.table.actions')}</span>,
      width: '13%',
      render: (flow) => (
        <span className="omni-automation-actions">
          <Button size="sm" onClick={() => open(flow)}>
            {t('automation.edit')}
          </Button>
          <Menu size="lg" placement="auto" label={t('automation.moreFor', { name: flow.name })} items={menuItems(flow)} />
        </span>
      ),
    },
  ]

  return (
    <div className="omni-automation">
      <TopBar
        breadcrumb={automationBreadcrumb(t, [{ label: t('automation.flows.title') }])}
        title={t('automation.flows.title')}
        subtitle={t('automation.flows.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setDialog('choose')}>
            {t('automation.flows.create')}
          </Button>
        }
      />

      {!automation.ready ? (
        <AutomationLoading />
      ) : (
        <section className={`omni-automation__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('automation.flows.title')}>
          {isEmpty ? (
            <AutomationEmpty
              title={t('automation.flows.empty.title')}
              description={t('automation.flows.empty.description')}
              actions={[
                { label: t('automation.flows.create'), primary: true, onClick: () => setDialog('choose') },
                { label: t('automation.browseTemplates'), onClick: () => navigate('/automation/templates?tab=event') },
              ]}
            />
          ) : (
            <AutomationList
              label={t('automation.flows.title')}
              unit={t('automation.units.flows')}
              tabs={FLOW_TABS.map((key) => ({ value: key, label: t(`automation.tabs.${key}`), count: counts[key] }))}
              tab={tab}
              onTab={setTab}
              query={query}
              onQuery={setQuery}
              searchPlaceholder={t('automation.flows.search')}
              filter={{
                label: t('automation.flows.triggerFilter'),
                value: trigger,
                onChange: setTrigger,
                options: [{ value: 'all', label: t('automation.flows.allTriggers'), divider: true }, ...TRIGGERS.map((key) => ({ value: key, label: t(`automation.triggers.${key}`) }))],
              }}
              columns={columns}
              rows={rows}
              total={flows.length}
            />
          )}
        </section>
      )}

      {dialog === 'choose' && <CreateChoiceDialog kind="flows" onContinue={startWith} onClose={() => setDialog(null)} />}
      {dialog === 'ai' && <AiDraftDialog kind="flows" onClose={() => setDialog(null)} />}
      {actions.dialogs}
    </div>
  )
}

export default FlowsPage
