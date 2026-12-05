// =============================================================
// <CommentRulesPage /> – Figma "Automation · Comment to DM" (Default · Empty
//   state · Row actions · Delete rule · Create rule (+ validation error))
//   toolbar: All · Active · Paused · Draft (counts) | search · All accounts
//   table: Rule (icon · name · description) | Instagram account | Keywords |
//          Last edited | Status | Edit · ⋯
// Row menu: Edit rule · Duplicate · Pause rule / Resume rule / Activate rule
//   | Delete rule (confirm). Create / Edit open <CommentRuleDialog />.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import Chip from '@/shared/components/Chip/Chip'
import AutomationList from './components/AutomationList'
import { AutomationEmpty, AutomationLoading, EditedCell, NameCell, StatusPill } from './components/AutomationParts'
import CommentRuleDialog from './components/CommentRuleDialog'
import { useItemActions } from './components/useItemActions'
import { useAutomation } from './automationStore'
import { RULE_TABS, automationBreadcrumb, findById, matchesQuery } from './automation.utils'
import '@/features/contacts/Contacts.scss'
import './Automation.scss'

function CommentRulesPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const automation = useAutomation()
  const actions = useItemActions('rules')
  const { rules, igAccounts } = automation

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [account, setAccount] = useState('all')
  const [editing, setEditing] = useState(null) // null | 'new' | rule

  const rows = rules.filter((rule) => (tab === 'all' || rule.status === tab) && (account === 'all' || rule.accountId === account) && matchesQuery(rule, query))
  const counts = Object.fromEntries(RULE_TABS.map((key) => [key, key === 'all' ? rules.length : rules.filter((rule) => rule.status === key).length]))
  // TEMPORARY: /automation/comment-to-dm?demo=empty previews the first-time state
  const isEmpty = automation.ready && (rules.length === 0 || params.get('demo') === 'empty')

  const statusItem = (rule) => {
    if (rule.status === 'active') return { id: 'pause', label: t('automation.rules.actions.pause'), onSelect: () => actions.setStatus(rule, 'paused') }
    if (rule.status === 'paused') return { id: 'resume', label: t('automation.rules.actions.resume'), onSelect: () => actions.setStatus(rule, 'active') }
    return { id: 'activate', label: t('automation.rules.actions.activate'), onSelect: () => actions.setStatus(rule, 'active') }
  }

  const menuItems = (rule) => [
    { id: 'edit', label: t('automation.rules.actions.edit'), onSelect: () => setEditing(rule) },
    { id: 'duplicate', label: t('automation.rules.actions.duplicate'), onSelect: () => actions.duplicate(rule) },
    statusItem(rule),
    { id: 'delete', divider: true, danger: true, label: t('automation.rules.actions.delete'), onSelect: () => actions.remove(rule) },
  ]

  const columns = [
    {
      key: 'rule',
      header: t('automation.rules.table.rule'),
      width: '28%',
      rowHeader: true,
      render: (rule) => <NameCell name={rule.name} sub={rule.description || rule.message} onOpen={() => setEditing(rule)} />,
    },
    {
      key: 'account',
      header: t('automation.rules.table.account'),
      width: '17%',
      render: (rule) => <bdi className="omni-automation-cell__value">{findById(igAccounts, rule.accountId)?.handle ?? '—'}</bdi>,
    },
    {
      key: 'keywords',
      header: t('automation.rules.table.keywords'),
      width: '18%',
      render: (rule) => (
        <span className="omni-automation-keywords">
          {rule.keywords.map((keyword) => (
            <Chip key={keyword} tone="neutral">
              {keyword}
            </Chip>
          ))}
        </span>
      ),
    },
    { key: 'edited', header: t('automation.rules.table.edited'), width: '12%', render: (rule) => <EditedCell item={rule} showBy={false} /> },
    { key: 'status', header: t('automation.rules.table.status'), width: '11%', render: (rule) => <StatusPill status={rule.status} /> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('automation.table.actions')}</span>,
      width: '14%',
      render: (rule) => (
        <span className="omni-automation-actions">
          <Button size="sm" onClick={() => setEditing(rule)}>
            {t('automation.edit')}
          </Button>
          <Menu size="lg" placement="auto" label={t('automation.moreFor', { name: rule.name })} items={menuItems(rule)} />
        </span>
      ),
    },
  ]

  return (
    <div className="omni-automation">
      <TopBar
        breadcrumb={automationBreadcrumb(t, [{ label: t('automation.rules.title') }])}
        title={t('automation.rules.title')}
        subtitle={t('automation.rules.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setEditing('new')}>
            {t('automation.rules.create')}
          </Button>
        }
      />

      {!automation.ready ? (
        <AutomationLoading />
      ) : (
        <section className={`omni-automation__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('automation.rules.title')}>
          {isEmpty ? (
            <AutomationEmpty
              title={t('automation.rules.empty.title')}
              description={t('automation.rules.empty.description')}
              actions={[{ label: t('automation.rules.create'), primary: true, onClick: () => setEditing('new') }]}
            />
          ) : (
            <AutomationList
              label={t('automation.rules.title')}
              unit={t('automation.units.rules')}
              tabs={RULE_TABS.map((key) => ({ value: key, label: t(`automation.tabs.${key}`), count: counts[key] }))}
              tab={tab}
              onTab={setTab}
              query={query}
              onQuery={setQuery}
              searchPlaceholder={t('automation.rules.search')}
              filter={{
                label: t('automation.rules.accountFilter'),
                value: account,
                onChange: setAccount,
                options: [{ value: 'all', label: t('automation.rules.allAccounts'), divider: true }, ...igAccounts.map((item) => ({ value: item.id, label: `\u2066${item.handle}\u2069` }))],
              }}
              columns={columns}
              rows={rows}
              total={rules.length}
            />
          )}
        </section>
      )}

      {editing && <CommentRuleDialog rule={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {actions.dialogs}
    </div>
  )
}

export default CommentRulesPage
