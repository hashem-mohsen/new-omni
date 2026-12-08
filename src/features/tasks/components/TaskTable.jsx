// =============================================================
// Tasks table (Figma "Tasks") – built on <DataTable />
//   Task (icon · title · source) | Contact | Assigned to | Due | Status | ⋯
// Row menu (Figma "Row actions"): View task · Edit task · Mark as completed
// (Mark as open when done – T-08) | Reassign › · Change due date ·
// Open conversation | Delete task
//   Reassign → agents with their open tasks, ✓ on the current one
//   Open conversation → that conversation in the inbox (/inbox?chat=…); off
//   for a task without one
// The title (and View task) opens the details drawer (D-01).
// Agent cell / unassigned circle are shared with Contacts (same names, same look).
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import IconTile from '@/shared/components/IconTile/IconTile'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import { AgentCell } from '@/features/contacts/components/ContactTable'
import { findById } from '@/features/contacts/contacts.utils'
import { STATUS_TONES, getStatus } from '../tasks.utils'
import { useReassignItem } from './useReassignItem'


function TaskTable({ rows, store, text, empty, onView, onEdit, onChangeDate, onToggleDone, onReassign, onDelete }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { time } = useFormat()
  const { agents } = store
  const reassignItem = useReassignItem(store, onReassign)

  const menuItems = (row) => [
    { id: 'view', label: t('tasks.actions.view'), onSelect: () => onView(row) },
    { id: 'edit', label: t('tasks.actions.edit'), onSelect: () => onEdit(row) },
    {
      id: 'done',
      label: t(row.completed ? 'tasks.actions.markOpen' : 'tasks.actions.markDone'),
      onSelect: () => onToggleDone(row),
    },
    reassignItem(row, { divider: true }),
    { id: 'date', label: t('tasks.actions.changeDate'), onSelect: () => onChangeDate(row) },
    {
      id: 'conversation',
      label: t('tasks.actions.openConversation'),
      disabled: !row.chatId,
      onSelect: () => navigate(`/inbox?chat=${encodeURIComponent(row.chatId)}`),
    },
    { id: 'delete', divider: true, danger: true, label: t('tasks.actions.delete'), onSelect: () => onDelete(row) },
  ]

  const columns = [
    {
      key: 'task',
      header: t('tasks.table.task'),
      width: '28%',
      rowHeader: true,
      render: (row) => (
        <button type="button" className="omni-task-cell" onClick={() => onView(row)}>
          <IconTile icon="tasks" tone="accent" size={30} iconSize={14} />
          <span className="omni-task-cell__text">
            <bdi className={`omni-task-cell__title ${row.completed ? 'is-done' : ''}`}>{row.title}</bdi>
            <span className="omni-task-cell__sub">
              {row.source === 'manual'
                ? t('tasks.source.manual')
                : t('tasks.source.conversation', { platform: t(`contacts.platforms.${row.source}`) })}
            </span>
          </span>
        </button>
      ),
    },
    {
      key: 'contact',
      header: t('tasks.table.contact'),
      width: '15%',
      render: (row) => <bdi className="omni-task-cell__value">{row.contact.name || '—'}</bdi>,
    },
    {
      key: 'agent',
      header: t('tasks.table.agent'),
      width: '16%',
      // The task carries its agent's name – also when that agent isn't listed
      render: (row) => <AgentCell agent={findById(agents, row.agentId) ?? (row.agentName ? { name: row.agentName } : null)} />,
    },
    {
      key: 'due',
      header: t('tasks.table.due'),
      width: '13%',
      render: (row) => (
        <span className="omni-task-cell__text">
          <span className="omni-task-cell__value">{text.day(row.dueAt)}</span>
          <span className="omni-task-cell__sub">{time(row.dueAt)}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: t('tasks.table.status'),
      width: '13%',
      render: (row) => {
        const status = getStatus(row)
        return (
          <Pill tone={STATUS_TONES[status]} size="sm" dot>
            {t(`tasks.status.${status}`)}
          </Pill>
        )
      },
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('tasks.table.actions')}</span>,
      width: '15%',
      render: (row) => (
        // floating: on the window, so the table / toolbar can neither clip nor cover it
        <Menu size="lg" placement="auto" floating label={t('tasks.actions.more', { title: row.title })} items={menuItems(row)} />
      ),
    },
  ]

  return (
    <DataTable
      label={t('tasks.title')}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={empty}
      minWidth={900}
      className="omni-tasks-table"
    />
  )
}

export default TaskTable
