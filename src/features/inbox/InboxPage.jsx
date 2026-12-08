// =============================================================
// <InboxPage /> – omnichannel inbox (Figma: Design Enterprise CRM Inbox)
// -------------------------------------------------------------
// Layout: shared <TopBar /> on top, then one bordered card split in 3 columns (Figma 318 | 502 | 258):
//   conversation list | chat | customer details (toggleable)
// Responsive:
//   ≥1200px  3 columns
//   <1200px  details panel slides over the chat
//   <768px   list OR chat (master → detail, with a back button)
// Data (phase I-1): the list comes from the API (inbox.api.js) – filtered,
// sorted, searched and paged on the server, 30 at a time.
// /inbox?chat=<chat_id> (e.g. "Open conversation" on Contacts) opens that
// conversation, even when it isn't in the loaded page; the param is then dropped.
// Resolve / reopen is saved (then the list reloads – counts and the current
// view may change). Not wired yet: messages / sending (Socket.IO, I-3), notes
// and customer details (I-2), new conversations (I-3) – this page only.
// =============================================================
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import { useApiData } from '@/shared/hooks/useApiData'
import { useSession } from '@/shared/session/sessionStore'
import { useToast } from '@/shared/components/Toast/toastStore'
import ConversationList from './components/ConversationList'
import ChatPanel from './components/ChatPanel'
import CustomerPanel from './components/CustomerPanel'
import NewConversationModal from './components/NewConversationModal'
import { getChat, getChats, getInboxAccounts, setChatStatus } from './inbox.api'
import './Inbox.scss'

const DEFAULT_FILTERS = { query: '', platform: 'all', account: 'all', status: 'all', sort: 'newest' }
const WIDE_SCREEN = '(min-width: 1200px)'
// Wait this long after the last keystroke before searching
const SEARCH_DELAY_MS = 300

// Activity entry for the customer panel timeline
const activityEntry = (type, icon, params) => ({ id: crypto.randomUUID(), type, icon, params, at: new Date() })

function InboxPage() {
  const { t } = useTranslation()
  const { user } = useSession()
  const toast = useToast()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [query, setQuery] = useState('') // filters.query after the search delay
  const [selectedId, setSelectedId] = useState(null)
  // Details panel starts open only where there's room for 3 columns
  const [detailsOpen, setDetailsOpen] = useState(() => window.matchMedia(WIDE_SCREEN).matches)
  const [mobileChat, setMobileChat] = useState(false) // <768px: chat shown instead of list
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setQuery(filters.query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.query])

  // ---------- server data ----------
  const { data: accountsData } = useApiData(getInboxAccounts)
  const accounts = accountsData ?? []

  const params = { view: filters.status, sort: filters.sort, q: query, account: filters.account === 'all' ? '' : filters.account }
  const paramsKey = JSON.stringify(params)
  const { data, loading, error, reload } = useApiData(getChats, params)

  // Pages after the first one, for the current params only
  const [more, setMore] = useState({ key: null, rows: [] })
  const [loadingMore, setLoadingMore] = useState(false)

  // Changes made on this page that the API doesn't save yet (read, resolve, notes,
  // started conversations) – applied on top of the loaded rows
  const [patches, setPatches] = useState({})
  const [started, setStarted] = useState([])

  const extraRows = useMemo(() => (more.key === paramsKey ? more.rows : []), [more, paramsKey])
  const conversations = useMemo(() => {
    // A conversation opened from New Conversation may also arrive in a page – keep it once
    const seen = new Set()
    const rows = [...started, ...(data?.rows ?? []), ...extraRows].filter((row) => !seen.has(row.id) && seen.add(row.id))
    return rows.map((row) => (patches[row.id] ? { ...row, ...patches[row.id] } : row))
  }, [started, data, extraRows, patches])

  const total = data?.total ?? 0
  const loadedFromServer = (data?.rows.length ?? 0) + extraRows.length
  const hasMore = Boolean(data) && !loading && loadedFromServer < total

  const loadMore = async () => {
    if (!hasMore || loadingMore) return
    setLoadingMore(true)
    try {
      const page = await getChats({ ...params, offset: loadedFromServer })
      setMore((current) => ({ key: paramsKey, rows: [...(current.key === paramsKey ? current.rows : []), ...page.rows] }))
    } catch {
      // The next scroll tries again
    } finally {
      setLoadingMore(false)
    }
  }

  const loadState = !data ? (error ? 'error' : 'loading') : loadingMore ? 'loadingMore' : 'ready'

  // The open conversation (the first one until another is picked)
  const selected = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0] ?? null

  // Update one conversation by id (this page only)
  const patch = (id, update) =>
    setPatches((current) => {
      const conversation = conversations.find((item) => item.id === id)
      return conversation ? { ...current, [id]: { ...current[id], ...update(conversation) } } : current
    })

  // Opening a conversation marks it as read
  const openConversation = (id) => {
    setSelectedId(id)
    setMobileChat(true)
    patch(id, () => ({ unread: 0 }))
  }

  // Sending is disabled until messages are wired (phase I-3)
  const sendMessage = () => {}

  // Saved on the server, then the list reloads (counts, and the current view
  // may no longer include it). The customer panel reloads its activity.
  const toggleResolved = async () => {
    const { id, status } = selected
    const next = status === 'resolved' ? 'open' : 'resolved'
    try {
      await setChatStatus(id, next)
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      return
    }
    patch(id, () => ({ status: next }))
    reload()
  }

  const addNote = (text) =>
    patch(selected.id, (item) => ({
      activity: [{ ...activityEntry('noteAdded', 'file-text', { name: user?.name?.split(' ')[0] ?? '' }), text }, ...item.activity],
    }))

  // Show a conversation that may not be in the loaded list (added on top – the
  // list keeps it once even when a page brings it too)
  const showConversation = (conversation) => {
    setStarted((list) => (list.some((item) => item.id === conversation.id) ? list : [conversation, ...list]))
    openConversation(conversation.id)
  }

  // From New Conversation: an existing conversation (from the customer search)
  const startConversation = (conversation) => {
    setModalOpen(false)
    showConversation(conversation)
  }

  // ?chat=<chat_id> → load and open it, then drop the param (a refresh doesn't reopen it)
  const [searchParams, setSearchParams] = useSearchParams()
  const linkedChat = searchParams.get('chat')
  const openLinked = useEffectEvent(async (chatId, isCurrent) => {
    try {
      const conversation = await getChat({ chatId })
      if (isCurrent()) showConversation(conversation)
    } catch (failure) {
      if (isCurrent()) toast(failure.message, { tone: 'danger' })
    }
    if (isCurrent()) {
      setSearchParams(
        (current) => {
          current.delete('chat')
          return current
        },
        { replace: true },
      )
    }
  })
  useEffect(() => {
    if (!linkedChat) return undefined
    let current = true
    // One tick later, so StrictMode's double mount asks once
    const timer = setTimeout(() => openLinked(linkedChat, () => current))
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [linkedChat])

  const classes = ['omni-inbox', detailsOpen && 'has-details', mobileChat && 'is-chat-view'].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <TopBar
        breadcrumb={[{ label: t('inbox.title') }]}
        title={t('inbox.title')}
        subtitle={t('inbox.pageSubtitle')}
      />

      <div className="omni-inbox__frame">
        <ConversationList
          conversations={conversations}
          accounts={accounts}
          total={total}
          totals={data?.counts ?? {}}
          loadState={loadState}
          filters={filters}
          onFiltersChange={(changes) => setFilters((current) => ({ ...current, ...changes }))}
          selectedId={selected?.id}
          onSelect={openConversation}
          onLoadMore={loadMore}
          onRetry={reload}
          onNewConversation={() => setModalOpen(true)}
        />

        {selected && (
          <ChatPanel
            key={selected.id}
            conversation={selected}
            detailsOpen={detailsOpen}
            onToggleDetails={() => setDetailsOpen((open) => !open)}
            onToggleResolved={toggleResolved}
            onAssigned={reload}
            onSend={sendMessage}
            onBack={() => setMobileChat(false)}
          />
        )}

        {selected && detailsOpen && (
          // Keyed by status too, so its activity loads again after resolve / reopen
          <CustomerPanel key={`${selected.id}:${selected.status}`} conversation={selected} onClose={() => setDetailsOpen(false)} onAddNote={addNote} />
        )}
      </div>

      {modalOpen && (
        <NewConversationModal
          accounts={accounts}
          onClose={() => setModalOpen(false)}
          onStart={startConversation}
        />
      )}
    </div>
  )
}

export default InboxPage
