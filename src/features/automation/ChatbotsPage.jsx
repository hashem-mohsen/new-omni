// =============================================================
// <ChatbotsPage /> – Figma "Automation · Chatbots" (Default · Empty state ·
//   Row actions · Delete chatbot · Create chatbot (choose how))
//   toolbar: All · Active · Draft (counts) | search · All channels
//   table: Chatbot | Channel | Steps | Last edited | Status | Edit · ⋯
// Row menu: Edit chatbot · Rename · Duplicate · Deactivate (→ Draft) /
//   Activate (drafts – an incomplete one opens the builder, GAP-04) | Delete chatbot.
// "Create chatbot" → Start blank → builder · Use a template → Template library
//   (WhatsApp chatbots tab) · Create with AI → describe dialog (GAP-11).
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
import { CHANNELS, CHATBOT_TABS, automationBreadcrumb, countNodes, matchesQuery, treeIssues } from './automation.utils'
import '@/features/contacts/Contacts.scss'
import './Automation.scss'

function ChatbotsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const automation = useAutomation()
  const actions = useItemActions('chatbots')
  const { chatbots } = automation

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [channel, setChannel] = useState('all')
  const [dialog, setDialog] = useState(null) // 'choose' | 'ai'

  const rows = chatbots.filter((bot) => (tab === 'all' || bot.status === tab) && (channel === 'all' || bot.channel === channel) && matchesQuery(bot, query))
  const counts = Object.fromEntries(CHATBOT_TABS.map((key) => [key, key === 'all' ? chatbots.length : chatbots.filter((bot) => bot.status === key).length]))
  // TEMPORARY: /automation/chatbots?demo=empty previews the first-time state
  const isEmpty = automation.ready && (chatbots.length === 0 || params.get('demo') === 'empty')

  const open = (bot) => navigate(`/automation/chatbots/${bot.id}`)

  const startWith = (choice) => {
    if (choice === 'scratch') navigate('/automation/chatbots/new')
    else if (choice === 'template') navigate('/automation/templates?tab=chatbot')
    else return setDialog('ai')
    setDialog(null)
  }

  const activate = (bot) => {
    // Can't activate an incomplete chatbot – the builder shows what's missing
    if (treeIssues(bot.tree).length) open(bot)
    else actions.setStatus(bot, 'active')
  }

  const menuItems = (bot) => [
    { id: 'edit', label: t('automation.chatbots.actions.edit'), onSelect: () => open(bot) },
    { id: 'rename', label: t('automation.chatbots.actions.rename'), onSelect: () => actions.rename(bot) },
    { id: 'duplicate', label: t('automation.chatbots.actions.duplicate'), onSelect: () => actions.duplicate(bot) },
    bot.status === 'active'
      ? { id: 'deactivate', label: t('automation.chatbots.actions.deactivate'), onSelect: () => actions.setStatus(bot, 'draft') }
      : { id: 'activate', label: t('automation.chatbots.actions.activate'), onSelect: () => activate(bot) },
    { id: 'delete', divider: true, danger: true, label: t('automation.chatbots.actions.delete'), onSelect: () => actions.remove(bot) },
  ]

  const columns = [
    {
      key: 'chatbot',
      header: t('automation.chatbots.table.chatbot'),
      width: '30%',
      rowHeader: true,
      render: (bot) => <NameCell name={bot.name} sub={bot.description} onOpen={() => open(bot)} />,
    },
    { key: 'channel', header: t('automation.chatbots.table.channel'), width: '16%', render: (bot) => <ChannelLabel channel={bot.channel} /> },
    {
      key: 'steps',
      header: t('automation.chatbots.table.steps'),
      width: '12%',
      render: (bot) => <span className="omni-automation-cell__value">{t('automation.stepCount', { count: countNodes(bot.tree) })}</span>,
    },
    { key: 'edited', header: t('automation.chatbots.table.edited'), width: '16%', render: (bot) => <EditedCell item={bot} /> },
    { key: 'status', header: t('automation.chatbots.table.status'), width: '12%', render: (bot) => <StatusPill status={bot.status} /> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('automation.table.actions')}</span>,
      width: '14%',
      render: (bot) => (
        <span className="omni-automation-actions">
          <Button size="sm" onClick={() => open(bot)}>
            {t('automation.edit')}
          </Button>
          <Menu size="lg" placement="auto" label={t('automation.moreFor', { name: bot.name })} items={menuItems(bot)} />
        </span>
      ),
    },
  ]

  return (
    <div className="omni-automation">
      <TopBar
        breadcrumb={automationBreadcrumb(t, [{ label: t('automation.chatbots.title') }])}
        title={t('automation.chatbots.title')}
        subtitle={t('automation.chatbots.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setDialog('choose')}>
            {t('automation.chatbots.create')}
          </Button>
        }
      />

      {!automation.ready ? (
        <AutomationLoading />
      ) : (
        <section className={`omni-automation__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('automation.chatbots.title')}>
          {isEmpty ? (
            <AutomationEmpty
              title={t('automation.chatbots.empty.title')}
              description={t('automation.chatbots.empty.description')}
              actions={[
                { label: t('automation.chatbots.create'), primary: true, onClick: () => setDialog('choose') },
                { label: t('automation.browseTemplates'), onClick: () => navigate('/automation/templates?tab=chatbot') },
              ]}
            />
          ) : (
            <AutomationList
              label={t('automation.chatbots.title')}
              unit={t('automation.units.chatbots')}
              tabs={CHATBOT_TABS.map((key) => ({ value: key, label: t(`automation.tabs.${key}`), count: counts[key] }))}
              tab={tab}
              onTab={setTab}
              query={query}
              onQuery={setQuery}
              searchPlaceholder={t('automation.chatbots.search')}
              filter={{
                label: t('automation.chatbots.channelFilter'),
                value: channel,
                onChange: setChannel,
                options: [{ value: 'all', label: t('automation.chatbots.allChannels'), divider: true }, ...CHANNELS.map((key) => ({ value: key, label: t(`automation.channels.${key}`) }))],
              }}
              columns={columns}
              rows={rows}
              total={chatbots.length}
            />
          )}
        </section>
      )}

      {dialog === 'choose' && <CreateChoiceDialog kind="chatbots" onContinue={startWith} onClose={() => setDialog(null)} />}
      {dialog === 'ai' && <AiDraftDialog kind="chatbots" onClose={() => setDialog(null)} />}
      {actions.dialogs}
    </div>
  )
}

export default ChatbotsPage
