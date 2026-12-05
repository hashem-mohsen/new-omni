// =============================================================
// <InboxPage /> – omnichannel inbox (Figma: Design Enterprise CRM Inbox)
// -------------------------------------------------------------
// Layout: shared <TopBar /> on top, then one bordered card split in 3 columns (Figma 318 | 502 | 258):
//   conversation list | chat | customer details (toggleable)
// Responsive:
//   ≥1200px  3 columns
//   <1200px  details panel slides over the chat
//   <768px   list OR chat (master → detail, with a back button)
// All state lives here; data comes from inbox.mock.js for now.
// =============================================================
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import DateRangeMenu from '@/layout/TopBar/DateRangeMenu'
import { DEFAULT_DATE_RANGE } from '@/layout/TopBar/dateRange'
import ConversationList from './components/ConversationList'
import ChatPanel from './components/ChatPanel'
import CustomerPanel from './components/CustomerPanel'
import NewConversationModal from './components/NewConversationModal'
import { MOCK_AGENT, MOCK_CONVERSATIONS, MOCK_TOTALS } from './inbox.mock'
import { matchesFilters, normalizeConversation } from './inbox.utils'
import './Inbox.scss'

const DEFAULT_FILTERS = { query: '', platform: 'all', account: 'all', status: 'all', sort: 'newest' }
const WIDE_SCREEN = '(min-width: 1200px)'

// Activity entry for the customer panel timeline
const activityEntry = (type, icon, params) => ({ id: crypto.randomUUID(), type, icon, params, at: new Date() })

function InboxPage() {
  const { t } = useTranslation()
  const [conversations, setConversations] = useState(() => MOCK_CONVERSATIONS.map(normalizeConversation))
  const [selectedId, setSelectedId] = useState(MOCK_CONVERSATIONS[0].id)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  // Details panel starts open only where there's room for 3 columns
  const [detailsOpen, setDetailsOpen] = useState(() => window.matchMedia(WIDE_SCREEN).matches)
  const [mobileChat, setMobileChat] = useState(false) // <768px: chat shown instead of list
  const [modalOpen, setModalOpen] = useState(false)
  const [range, setRange] = useState(DEFAULT_DATE_RANGE) // header date range – not wired to the mock data yet

  const selected = conversations.find((conversation) => conversation.id === selectedId)

  const visible = useMemo(() => {
    const list = conversations.filter((conversation) => matchesFilters(conversation, filters))
    const direction = filters.sort === 'newest' ? 1 : -1
    return list.sort((a, b) => (a.minutesAgo - b.minutesAgo) * direction)
  }, [conversations, filters])

  // Update one conversation by id
  const patch = (id, update) =>
    setConversations((list) => list.map((item) => (item.id === id ? { ...item, ...update(item) } : item)))

  // Opening a conversation marks it as read
  const openConversation = (id) => {
    setSelectedId(id)
    setMobileChat(true)
    patch(id, () => ({ unread: 0 }))
  }

  const sendMessage = (text) =>
    patch(selectedId, (item) => ({
      minutesAgo: 0,
      messages: [...item.messages, { id: crypto.randomUUID(), type: 'text', from: 'agent', text, at: new Date() }],
    }))

  const toggleResolved = () =>
    patch(selectedId, (item) => {
      const resolving = item.status !== 'resolved'
      return {
        status: resolving ? 'resolved' : 'open',
        activity: [activityEntry(resolving ? 'resolved' : 'reopened', resolving ? 'check' : 'clock'), ...item.activity],
      }
    })

  const addNote = (text) =>
    patch(selectedId, (item) => ({
      activity: [{ ...activityEntry('noteAdded', 'file-text', { name: MOCK_AGENT.name.split(' ')[0] }), text }, ...item.activity],
    }))

  // From the modal: reuse an existing thread with that contact on that account, or start a new one
  const startConversation = ({ contact, accountId }) => {
    const existing = conversations.find(
      (item) => item.accountId === accountId && item.contact.name === contact.name,
    )
    const id = existing?.id ?? crypto.randomUUID()

    if (!existing) {
      const conversation = {
        id,
        contact,
        accountId,
        status: 'open',
        unread: 0,
        assignee: MOCK_AGENT.name,
        minutesAgo: 0,
        messages: [],
        activity: [activityEntry('started', 'message-square')],
      }
      setConversations((list) => [conversation, ...list])
      // Make sure the new thread isn't hidden by the current filters
      setFilters(DEFAULT_FILTERS)
    }

    setModalOpen(false)
    openConversation(id)
  }

  const classes = ['omni-inbox', detailsOpen && 'has-details', mobileChat && 'is-chat-view'].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <TopBar
        breadcrumb={[{ label: t('inbox.title') }]}
        title={t('inbox.title')}
        subtitle={t('inbox.pageSubtitle')}
        actions={<DateRangeMenu value={range} onChange={setRange} />}
      />

      <div className="omni-inbox__frame">
        <ConversationList
          conversations={visible}
          totals={MOCK_TOTALS}
          filters={filters}
          onFiltersChange={(changes) => setFilters((current) => ({ ...current, ...changes }))}
          selectedId={selectedId}
          onSelect={openConversation}
          onNewConversation={() => setModalOpen(true)}
        />

        {selected && (
          <ChatPanel
            conversation={selected}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((open) => !open)}
            onToggleResolved={toggleResolved}
            onSend={sendMessage}
            onBack={() => setMobileChat(false)}
          />
        )}

        {selected && detailsOpen && (
          <CustomerPanel key={selected.id} conversation={selected} onClose={() => setDetailsOpen(false)} onAddNote={addNote} />
        )}
      </div>

      {modalOpen && (
        <NewConversationModal
          contacts={conversations.map((item) => item.contact)}
          onClose={() => setModalOpen(false)}
          onStart={startConversation}
        />
      )}
    </div>
  )
}

export default InboxPage
