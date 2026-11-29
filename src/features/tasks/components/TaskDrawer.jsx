// =============================================================
// Task details drawer (Figma "Tasks — Task details (drawer)") – 540 wide
//   status pill · ✕ / title
//   Mark as completed (Mark as open when done – D-06) · Edit · Open conversation · ⋮
//   Assigned to · Due · Created (· by …)
//   contact card (avatar · name · VIP · channel + phone · "View contact")
//   Note · Internal (only when there is a note – D-07)
//   Activity timeline, oldest first (D-03)
// ⋮ → Reassign › · Change due date · Delete task (D-05)
// "View contact" opens that contact on the Contacts page (D-04);
// "Open conversation" goes to /inbox only (T-04).
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import Chip from '@/shared/components/Chip/Chip'
import Avatar from '@/shared/components/Avatar/Avatar'
import { useFormat } from '@/shared/hooks/useFormat'
import { AgentCell } from '@/features/contacts/components/ContactTable'
import { findById, fullName } from '@/features/contacts/contacts.utils'
import { STATUS_TONES, getStatus } from '../tasks.utils'
import { useReassignItem } from './useReassignItem'

function TaskDrawer({ task, store, text, onClose, onEdit, onToggleDone, onReassign, onChangeDate, onDelete }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { time } = useFormat()
  const titleId = useId()
  const reassignItem = useReassignItem(store, onReassign)

  const status = getStatus(task)
  const contact = findById(store.contacts, task.contactId)
  const platform = contact ? text.platformOf(contact) : null
  const vip = contact?.labels.includes('vip')
  const dueText = (iso) => `${text.day(iso)}, ${time(iso)}`

  const activityText = (entry) => {
    switch (entry.type) {
      case 'created':
        return entry.source && entry.source !== 'manual'
          ? t('tasks.drawer.activity.createdFrom', { name: entry.by, platform: t(`contacts.platforms.${entry.source}`) })
          : t('tasks.drawer.activity.created', { name: entry.by })
      case 'assigned':
        return t('tasks.drawer.activity.assigned', { agent: findById(store.agents, entry.agentId)?.name ?? '' })
      case 'due':
        return t('tasks.drawer.activity.due', { due: dueText(entry.dueAt) })
      default:
        return t(`tasks.drawer.activity.${entry.type}`, { name: entry.by })
    }
  }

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
        <Button onClick={() => navigate('/inbox')}>{t('tasks.actions.openConversation')}</Button>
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
              <AgentCell agent={findById(store.agents, task.agentId)} />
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

        {contact && (
          <div className="omni-task-contact">
            <Avatar name={fullName(contact)} size={34} color="navy" />
            <span className="omni-task-contact__text">
              <span className="omni-task-contact__name">
                <bdi>{fullName(contact)}</bdi>
                {vip && <Chip tone="amber">VIP</Chip>}
              </span>
              <span className="omni-task-contact__sub">
                {t(`contacts.platforms.${platform}`)} · <bdi dir={contact.phone ? 'ltr' : undefined}>{text.subtitle(contact)}</bdi>
              </span>
            </span>
            <Button variant="link" className="omni-task-drawer__link" onClick={() => navigate(`/contacts?contact=${contact.id}`)}>
              {t('tasks.drawer.viewContact')}
            </Button>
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
                <span className="omni-task-activity__text">{activityText(entry)}</span>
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
