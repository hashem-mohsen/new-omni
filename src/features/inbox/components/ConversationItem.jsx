// =============================================================
// One conversation row (Figma: fill × 92 min, padding 11/12, gap 10)
//   [avatar]  Olivia Martin                 2m   (2)
//    (W)      Perfect, thank you! When…          SH
//             Customer Support · ● Open · Priority
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { minutesSince, previewText, timeAgo } from '../inbox.utils'

function ConversationItem({ conversation, selected, onSelect }) {
  const { t } = useTranslation()
  const { contact, platform, account, status, priority, unread, assignee, updatedAt } = conversation
  const preview = previewText(conversation.preview, t)

  return (
    <li>
      <button
        type="button"
        className={`omni-convo ${selected ? 'is-selected' : ''} ${unread > 0 ? 'is-unread' : ''}`}
        aria-current={selected ? 'true' : undefined}
        onClick={onSelect}
      >
        <span className="omni-convo__avatar">
          <Avatar name={contact.name} src={contact.photo} color={contact.color} size={42} />
          <PlatformMark platform={platform} size={16} className="omni-convo__platform" />
        </span>

        <span className="omni-convo__body">
          <span className="omni-convo__row">
            <span className="omni-convo__name">
              <bdi>{contact.name}</bdi>
            </span>
            {updatedAt && <span className="omni-convo__time">{timeAgo(minutesSince(updatedAt), t)}</span>}
          </span>
          <span className="omni-convo__preview">
            <bdi>{preview || t('inbox.chat.noMessages')}</bdi>
          </span>
          <span className="omni-convo__meta">
            <span className="omni-convo__account">{account.name}</span>
            <span className={`omni-status omni-status--${status}`}>{t(`inbox.status.${status}`)}</span>
            {priority && <span className="omni-convo__priority">{t('inbox.priority')}</span>}
          </span>
        </span>

        <span className="omni-convo__aside">
          {unread > 0 && (
            <span className="omni-convo__unread" aria-label={t('inbox.unreadCount', { count: unread })}>
              {unread}
            </span>
          )}
          {assignee && (
            <span className="omni-convo__assignee" title={t('inbox.assignedTo', { name: assignee })}>
              <Avatar name={assignee} size={22} />
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

export default ConversationItem
