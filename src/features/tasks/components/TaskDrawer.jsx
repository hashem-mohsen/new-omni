// =============================================================
// Task details drawer (Figma "Tasks — Task details (drawer)") – 540 wide
//   status pill · ✕ / title
//   Mark as completed (Mark as open when done – D-06) · Edit · Open conversation · ⋮
//   Assigned to · Due · Created (· by …)
//   contact card (avatar · name · channel + phone)
//   Note · Internal (only when there is a note – D-07)
//   Activity timeline, oldest first (D-03) – the API's own (English) text (GAP-TK09)
// ⋮ → Reassign › · Change due date · Delete task (D-05)
// A task only knows its contact's name / number (not the contact's key), so
// there is no "View contact" and no VIP chip. "Open conversation" opens that
// conversation in the inbox (/inbox?chat=…); off without one.
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import Avatar from '@/shared/components/Avatar/Avatar'
import { useFormat } from '@/shared/hooks/useFormat'
import { AgentCell } from '@/features/contacts/components/ContactTable'
import { findById } from '@/features/contacts/contacts.utils'
import { STATUS_TONES, getStatus } from '../tasks.utils'
import { useReassignItem } from './useReassignItem'

function TaskDrawer({ task, store, text, onClose, onEdit, onToggleDone, onReassign, onChangeDate, onDelete }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { time } = useFormat()
  const titleId = useId()
  const reassignItem = useReassignItem(store, onReassign)

  const status = getStatus(task)
  const { contact } = task
  const agent = findById(store.agents, task.agentId) ?? (task.agentName ? { name: task.agentName } : null)
  const dueText = (iso) => `${text.day(iso)}, ${time(iso)}`

  return (
    <Drawer labelledBy={titleId} onClose={onClose} className="omni-task-drawer">
      <header className="omni-task-drawer__header">
        <div className="omni-task-drawer__heading">
          <Pill tone={STATUS_TONES[status]} size="sm" dot>
            {t(`tasks.status.${status}`)}
          </Pill>
          <h2 id={titleId} dir="auto">
            {task.title}
          </h2>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-task-drawer__actions">
        <Button variant="primary" onClick={() => onToggleDone(task)}>
          {t(task.completed ? 'tasks.actions.markOpen' : 'tasks.actions.markDone')}
        </Button>
        <Button onClick={() => onEdit(task)}>{t('tasks.drawer.edit')}</Button>
        <Button disabled={!task.chatId} onClick={() => navigate(`/inbox?chat=${encodeURIComponent(task.chatId)}`)}>
          {t('tasks.actions.openConversation')}
        </Button>
        <Menu
          size="lg"
          placement="auto"
          icon="more-vertical"
          label={t('tasks.drawer.more')}
          className="omni-task-drawer__more"
          items={[
            reassignItem(task),
            { id: 'date', label: t('tasks.actions.changeDate'), onSelect: () => onChangeDate(task) },
            { id: 'delete', divider: true, danger: true, label: t('tasks.actions.delete'), onSelect: () => onDelete(task) },
          ]}
        />
      </div>

      <div className="omni-task-drawer__body">
        <dl className="omni-task-details">
          <div>
            <dt>{t('tasks.drawer.fields.agent')}</dt>
            <dd>
              <AgentCell agent={agent} />
            </dd>
          </div>
          <div>
            <dt>{t('tasks.drawer.fields.due')}</dt>
            <dd>{dueText(task.dueAt)}</dd>
          </div>
          <div>
            <dt>{t('tasks.drawer.fields.created')}</dt>
            <dd>
              {task.createdBy
                ? t('tasks.drawer.createdBy', { when: text.dayTime(task.createdAt), name: task.createdBy })
                : text.dayTime(task.createdAt)}
            </dd>
          </div>
        </dl>

        {contact.name && (
          <div className="omni-task-contact">
            <Avatar name={contact.name} size={34} color="navy" />
            <span className="omni-task-contact__text">
              <span className="omni-task-contact__name">
                <bdi>{contact.name}</bdi>
              </span>
              {(contact.platform || contact.phone) && (
                <span className="omni-task-contact__sub">
                  {[contact.platform && t(`contacts.platforms.${contact.platform}`), contact.phone].filter(Boolean).join(' · ')}
                </span>
              )}
            </span>
          </div>
        )}

        {task.note && (
          <div className="omni-task-note">
            <span className="omni-task-note__label">{t('tasks.drawer.note')}</span>
            <p dir="auto">{task.note}</p>
          </div>
        )}

        <section className="omni-task-activity" aria-labelledby={`${titleId}-activity`}>
          <h3 id={`${titleId}-activity`}>{t('tasks.drawer.activityTitle')}</h3>
          <ol>
            {(task.activity ?? []).map((entry) => (
              <li key={entry.id}>
                <span className="omni-task-activity__text">{entry.text}</span>
                <span className="omni-task-activity__time">{text.dayTime(entry.at)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Drawer>
  )
}

export default TaskDrawer
