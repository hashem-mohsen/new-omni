// =============================================================
// Middle column: the open conversation
//   header  (Figma 63px): contact · channel · actions (details, assign,
//           email, Resolve, more)
//   banner: "Assigned to Sara Hassan · Priority conversation"
//   thread  (olive gradient background, scrolls)
//   composer
// =============================================================
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import MessageBubble from './MessageBubble'
import Composer from './Composer'
import { findAccount, isToday } from '../inbox.utils'

function ChatPanel({ conversation, detailsOpen, onToggleDetails, onToggleResolved, onSend, onBack }) {
  const { t } = useTranslation()
  const threadRef = useRef(null)
  const { contact, assignee, priority, status, messages } = conversation
  const { platform, account } = findAccount(conversation.accountId)
  const channel = `${t(`inbox.platforms.${platform.id}`)} — ${account.name}`
  const resolved = status === 'resolved'

  // Keep the newest message in view (new conversation or new message)
  useEffect(() => {
    const thread = threadRef.current
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [conversation.id, messages.length])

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
            <Avatar name={contact.name} color={contact.color} size={38} />
            {contact.online && <span className="omni-chat__online" />}
          </button>
          <div className="omni-chat__who">
            <h2 className="omni-chat__name">
              <bdi>{contact.name}</bdi>
            </h2>
            <p className="omni-chat__handle">
              @{contact.handle} ·{' '}
              <span className={contact.online ? 'is-online' : ''}>
                {t(contact.online ? 'inbox.chat.online' : 'inbox.chat.offline')}
              </span>
            </p>
          </div>
        </div>

        <div className="omni-chat__channel" title={channel}>
          <PlatformMark platform={platform.id} size={20} />
          <span>
            <span className="omni-chat__channel-name">{t(`inbox.platforms.${platform.id}`)}</span>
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
          <button type="button" className="omni-inbox-btn omni-inbox-btn--icon" aria-label={t('inbox.chat.assign')} title={t('inbox.chat.assign')}>
            <Icon name="user-plus" size={16} />
          </button>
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

      <div className="omni-chat__thread" ref={threadRef} role="log" aria-live="polite">
        {messages.length > 0 ? (
          <>
            {!hasEarlier && (
              <div className="omni-chat__day">
                <span>{t('inbox.chat.today')}</span>
              </div>
            )}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </>
        ) : (
          <p className="omni-chat__empty">{t('inbox.chat.empty')}</p>
        )}
      </div>

      <Composer key={conversation.id} contactName={contact.name} platform={platform.id} channel={channel} onSend={onSend} />
    </section>
  )
}

export default ChatPanel
