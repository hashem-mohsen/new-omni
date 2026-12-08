// =============================================================
// Middle column: the open conversation
//   header  (Figma 63px): contact · channel · actions (details, assign,
//           email, Resolve, more)
//   banner: "Assigned to Sara Hassan · Priority conversation"
//   thread  (olive gradient background, scrolls)
//   composer
// Messages come over Socket.IO (loadConversation), 30 at a time: the newest
// page first, older ones when the thread is scrolled to the top (GAP-IN21).
// Assign (👤+) lists the agents the server sends with the conversation; picking
// one assigns it (assignAgent) and the page reloads its list.
// Sending is not wired yet – the composer is disabled (GAP-IN23).
// Mounted with key = conversation id, so a new conversation starts fresh.
// =============================================================
import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import Menu from '@/shared/components/Menu/Menu'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import MessageBubble from './MessageBubble'
import Composer from './Composer'
import { assignAgent, loadConversation } from '../inbox.api'
import { isToday } from '../inbox.utils'

// Load older messages when scrolled this close to the top
const LOAD_OLDER_PX = 80

function ChatPanel({ conversation, detailsOpen, onToggleDetails, onToggleResolved, onAssigned, onSend, onBack }) {
  const { t } = useTranslation()
  const toast = useToast()
  const threadRef = useRef(null)
  const { contact, priority, status, platform, account } = conversation
  const channel = `${t(`inbox.platforms.${platform}`)} — ${account.name}`
  const resolved = status === 'resolved'

  // ---------- messages ----------
  const { data: thread, error, reload } = useApiData(loadConversation, { rowId: conversation.rowId, chatId: conversation.id })
  const [older, setOlder] = useState([]) // pages before the first one, oldest first
  const [loadingOlder, setLoadingOlder] = useState(false)
  const messages = [...older, ...(thread?.messages ?? [])]
  const hasOlder = Boolean(thread) && messages.length < thread.total

  // The newest message in view when the first page arrives; when older ones
  // are added on top, the messages on screen stay where they were
  const scrollBottom = useRef(null) // distance from the bottom before older ones were added
  useLayoutEffect(() => {
    const element = threadRef.current
    if (!element) return
    if (scrollBottom.current === null) element.scrollTop = element.scrollHeight
    else element.scrollTop = element.scrollHeight - scrollBottom.current
    scrollBottom.current = null
  }, [thread, older])

  const loadOlder = async () => {
    if (!hasOlder || loadingOlder) return
    setLoadingOlder(true)
    try {
      const page = await loadConversation({ rowId: conversation.rowId, chatId: conversation.id, offset: messages.length })
      const element = threadRef.current
      scrollBottom.current = element ? element.scrollHeight - element.scrollTop : null
      setOlder((list) => [...page.messages, ...list])
    } catch {
      // Scrolling to the top again tries again
    } finally {
      setLoadingOlder(false)
    }
  }

  const handleScroll = (event) => {
    if (event.currentTarget.scrollTop < LOAD_OLDER_PX) loadOlder()
  }

  // ---------- assigning ----------
  const assignedNames = thread ? thread.assigned.map((agent) => agent.name) : conversation.assignee ? [conversation.assignee] : []
  const assignee = assignedNames[0] ?? null
  const assign = async (agent) => {
    try {
      await assignAgent({ chatId: conversation.id, agentUid: agent.uid })
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      return
    }
    reload()
    onAssigned()
    toast(t('inbox.chat.assignedToast', { name: agent.name }))
  }

  const hasEarlier = messages.some((message) => !isToday(message.at))

  return (
    <section className="omni-inbox__chat" aria-label={t('inbox.chat.messages', { name: contact.name })}>
      <header className="omni-chat__header">
        <button
          type="button"
          className="omni-inbox-btn omni-inbox-btn--icon omni-chat__back"
          aria-label={t('inbox.chat.back')}
          onClick={onBack}
        >
          <Icon name="arrow-left" size={16} flipRtl />
        </button>

        <div className="omni-chat__contact">
          {/* Clicking the avatar opens / closes the customer details panel */}
          <button
            type="button"
            className="omni-chat__avatar"
            aria-label={t('inbox.chat.details')}
            title={t('inbox.chat.details')}
            aria-expanded={detailsOpen}
            onClick={onToggleDetails}
          >
            <Avatar name={contact.name} src={contact.photo} color={contact.color} size={38} />
            {contact.online && <span className="omni-chat__online" />}
          </button>
          <div className="omni-chat__who">
            <h2 className="omni-chat__name">
              <bdi>{contact.name}</bdi>
            </h2>
            {contact.phone && (
              <p className="omni-chat__handle">
                <bdi dir="ltr">{contact.phone}</bdi>
              </p>
            )}
          </div>
        </div>

        <div className="omni-chat__channel" title={channel}>
          <PlatformMark platform={platform} size={20} />
          <span>
            <span className="omni-chat__channel-name">{t(`inbox.platforms.${platform}`)}</span>
            <span className="omni-chat__channel-account">{account.name}</span>
          </span>
        </div>

        <div className="omni-chat__actions">
          <button
            type="button"
            className="omni-inbox-btn omni-inbox-btn--icon"
            aria-label={t('inbox.chat.details')}
            title={t('inbox.chat.details')}
            aria-pressed={detailsOpen}
            onClick={onToggleDetails}
          >
            <Icon name="eye" size={16} />
          </button>
          <Menu
            label={t('inbox.chat.assign')}
            items={(thread?.agents ?? []).map((agent) => ({
              id: agent.uid,
              label: agent.name,
              leading: <Avatar name={agent.name} size={22} />,
              checked: thread.assigned.some((item) => item.uid === agent.uid),
              onSelect: () => assign(agent),
            }))}
            header={<span className="omni-inbox-field__label">{t('inbox.chat.assignTitle')}</span>}
            trigger={
              <span className="omni-inbox-btn omni-inbox-btn--icon">
                <Icon name="user-plus" size={16} />
              </span>
            }
          />
          <button type="button" className="omni-inbox-btn omni-inbox-btn--icon" aria-label={t('inbox.chat.email')} title={t('inbox.chat.email')}>
            <Icon name="mail" size={16} />
          </button>
          <button
            type="button"
            className={`omni-inbox-btn omni-chat__resolve ${resolved ? 'is-resolved' : ''}`}
            onClick={onToggleResolved}
          >
            <Icon name={resolved ? 'clock' : 'check'} size={15} />
            <span>{t(resolved ? 'inbox.chat.reopen' : 'inbox.chat.resolve')}</span>
          </button>
          <button type="button" className="omni-inbox-btn omni-inbox-btn--icon" aria-label={t('inbox.chat.more')} title={t('inbox.chat.more')}>
            <Icon name="more" size={16} />
          </button>
        </div>
      </header>

      {(assignee || priority) && (
        <div className="omni-chat__banner">
          {assignee ? (
            <span className="omni-chat__assigned">
              <Avatar name={assignee} size={20} />
              {t('inbox.chat.assignedTo')} <strong>{assignee}</strong>
            </span>
          ) : (
            <span>{t('inbox.chat.unassigned')}</span>
          )}
          {priority && <span className="omni-chat__priority">{t('inbox.chat.priority')}</span>}
        </div>
      )}

      <div className="omni-chat__thread" ref={threadRef} role="log" aria-live="polite" aria-busy={!thread || loadingOlder} onScroll={handleScroll}>
        {loadingOlder && <p className="omni-chat__empty">{t('inbox.chat.loadingOlder')}</p>}
        {messages.length > 0 ? (
          <>
            {!hasEarlier && !hasOlder && (
              <div className="omni-chat__day">
                <span>{t('inbox.chat.today')}</span>
              </div>
            )}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </>
        ) : (
          <p className="omni-chat__empty" role={error ? 'alert' : undefined}>
            {error ? t('inbox.chat.loadError') : thread ? t('inbox.chat.noMessages') : t('inbox.chat.loading')}
            {error && (
              <>
                {' '}
                <button type="button" className="omni-customer__link" onClick={reload}>
                  {t('inbox.retry')}
                </button>
              </>
            )}
          </p>
        )}
      </div>

      <Composer key={conversation.id} contactName={contact.name} platform={platform} channel={channel} disabled onSend={onSend} />
    </section>
  )
}

export default ChatPanel
