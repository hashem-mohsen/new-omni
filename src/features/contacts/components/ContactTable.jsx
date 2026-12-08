// =============================================================
// Contacts table (Figma "Contacts") – built on <DataTable />
//   Contact | Channel | Labels | Assigned agent | Last interaction | ⋯
// Row menu (Figma "Row actions"): View contact · Open conversation ·
// Edit contact | Assign agent › · Add label › · Create task | Delete contact
//   Assign agent → sub-menu of agents with their open conversations
//   Add label    → chevron only, no sub-menu yet (decision GAP-16)
//   Create task  → the Create task dialog for this contact (`onCreateTask`)
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import Avatar from '@/shared/components/Avatar/Avatar'
import Chip from '@/shared/components/Chip/Chip'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useToast } from '@/shared/components/Toast/toastStore'
import { findById, fullName } from '../contacts.utils'

// Contact labels as chips – "—" when there are none
export function LabelChips({ ids, labels, size }) {
  if (!ids.length) return <span className="omni-contact-cell__none">—</span>
  return (
    <span className="omni-contact-labels">
      {ids.map((id) => {
        const label = findById(labels, id)
        return (
          label && (
            <Chip key={id} tone={label.tone} size={size}>
              {label.name}
            </Chip>
          )
        )
      })}
    </span>
  )
}

// Agent avatar + name, or a dashed circle + "Unassigned"
export function AgentCell({ agent }) {
  const { t } = useTranslation()
  if (!agent) {
    return (
      <span className="omni-contact-agent is-empty">
        <span className="omni-contact-agent__placeholder" aria-hidden="true" />
        {t('contacts.unassigned')}
      </span>
    )
  }
  return (
    <span className="omni-contact-agent">
      <Avatar name={agent.name} size={22} />
      <bdi>{agent.name}</bdi>
    </span>
  )
}

function ContactTable({ rows, store, text, empty, onView, onEdit, onDelete, onCreateTask }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { agents, labels } = store
  // Saved on the server – a refusal shows as a toast and the row stays as it was
  const assignAgent = (id, agentId) => store.assignAgent(id, agentId).catch((failure) => toast(failure.message, { tone: 'danger' }))

  const menuItems = (row) => [
    { id: 'view', label: t('contacts.actions.view'), onSelect: () => onView(row) },
    // Opens this contact's conversation in the inbox; manual contacts have none (off)
    {
      id: 'conversation',
      label: t('contacts.actions.openConversation'),
      disabled: !row.chatId,
      onSelect: () => navigate(`/inbox?chat=${encodeURIComponent(row.chatId)}`),
    },
    { id: 'edit', label: t('contacts.actions.edit'), onSelect: () => onEdit(row) },
    {
      id: 'assign',
      divider: true,
      label: t('contacts.actions.assign'),
      children: [
        { id: 'none', label: t('contacts.unassigned'), checked: !row.agentId, onSelect: () => assignAgent(row.id, null) },
        ...agents.map((agent) => ({
          id: agent.id,
          label: agent.name,
          meta: t('contacts.openCount', { count: agent.open }),
          checked: row.agentId === agent.id,
          onSelect: () => assignAgent(row.id, agent.id),
        })),
      ],
    },
    { id: 'label', label: t('contacts.actions.addLabel'), children: [] },
    { id: 'task', label: t('contacts.actions.createTask'), onSelect: () => onCreateTask(row) },
    { id: 'delete', divider: true, danger: true, label: t('contacts.actions.delete'), onSelect: () => onDelete(row) },
  ]

  const columns = [
    {
      key: 'contact',
      header: t('contacts.table.contact'),
      width: '23%',
      rowHeader: true,
      render: (row) => (
        <button type="button" className="omni-contact-cell" onClick={() => onView(row)}>
          <Avatar name={fullName(row)} size={34} color="navy" />
          <span className="omni-contact-cell__text">
            <bdi className="omni-contact-cell__name">{fullName(row)}</bdi>
            <bdi className="omni-contact-cell__sub" dir={row.phone ? 'ltr' : undefined}>
              {text.subtitle(row)}
            </bdi>
          </span>
        </button>
      ),
    },
    {
      key: 'channel',
      header: t('contacts.table.channel'),
      width: '13%',
      render: (row) => {
        const platform = text.platformOf(row)
        return (
          <span className="omni-contact-channel">
            <PlatformMark platform={platform} variant="social" size={18} />
            {t(`contacts.platforms.${platform}`)}
          </span>
        )
      },
    },
    {
      key: 'labels',
      header: t('contacts.table.labels'),
      width: '21%',
      render: (row) => <LabelChips ids={row.labels} labels={labels} />,
    },
    {
      key: 'agent',
      header: t('contacts.table.agent'),
      width: '17%',
      render: (row) => <AgentCell agent={findById(agents, row.agentId)} />,
    },
    {
      key: 'last',
      header: t('contacts.table.lastInteraction'),
      width: '14%',
      render: (row) => <span className="omni-contact-cell__value">{text.lastSeen(row.lastInteractionAt)}</span>,
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('contacts.table.actions')}</span>,
      width: '12%',
      render: (row) => (
        // floating: on the window, so the table / toolbar can neither clip nor cover it
        <Menu size="lg" placement="auto" floating label={t('contacts.actions.more', { name: fullName(row) })} items={menuItems(row)} />
      ),
    },
  ]

  return (
    <DataTable
      label={t('contacts.title')}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={empty}
      minWidth={900}
      className="omni-contacts-table"
    />
  )
}

export default ContactTable
