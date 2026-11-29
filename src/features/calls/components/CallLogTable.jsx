// =============================================================
// Call logs table (Figma "Calls · Call logs") – built on <DataTable />
//   Caller (avatar · name · phone) | Call flow | Duration | Status | Date | Details · ⋯
// Row menu (Figma "Row actions"): View call details · Open contact ·
// Open conversation · Create task | Copy phone number (decision C-05).
// Open contact / Create task are only offered for callers that are contacts (C-06).
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import Button from '@/shared/components/Button/Button'
import Avatar from '@/shared/components/Avatar/Avatar'
import Pill from '@/shared/components/Pill/Pill'
import { formatPhone } from '@/features/contacts/contacts.utils'
import { LOG_TONES, findById, formatDuration } from '../calls.utils'

// Avatar with initials, or "?" for an unknown caller
export function CallerAvatar({ name, size = 30 }) {
  return name ? <Avatar name={name} size={size} color="navy" /> : <span className="omni-call-unknown" style={{ '--size': `${size}px` }}>?</span>
}

function CallLogTable({ rows, flows, text, empty, onView, onCreateTask, onCopy }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const menuItems = (row) => {
    const items = [{ id: 'view', label: t('calls.logs.actions.view'), onSelect: () => onView(row) }]
    if (row.contactId) items.push({ id: 'contact', label: t('calls.logs.actions.openContact'), onSelect: () => navigate(`/contacts?contact=${row.contactId}`) })
    items.push({ id: 'conversation', label: t('calls.logs.actions.openConversation'), onSelect: () => navigate('/inbox') })
    if (row.contactId) items.push({ id: 'task', label: t('calls.logs.actions.createTask'), onSelect: () => onCreateTask(row) })
    items.push({ id: 'copy', divider: true, label: t('calls.logs.actions.copyPhone'), onSelect: () => onCopy(row) })
    return items
  }

  const columns = [
    {
      key: 'caller',
      header: t('calls.logs.table.caller'),
      width: '24%',
      rowHeader: true,
      render: (row) => (
        <button type="button" className="omni-call-cell" onClick={() => onView(row)}>
          <CallerAvatar name={row.caller} />
          <span className="omni-call-cell__text">
            <bdi className="omni-call-cell__name">{row.caller ?? t('calls.logs.unknownCaller')}</bdi>
            <bdi className="omni-call-cell__sub" dir="ltr">
              {formatPhone(row.phone)}
            </bdi>
          </span>
        </button>
      ),
    },
    {
      key: 'flow',
      header: t('calls.logs.table.flow'),
      width: '20%',
      render: (row) => <bdi className="omni-call-cell__value">{findById(flows, row.flowId)?.name ?? '—'}</bdi>,
    },
    {
      key: 'duration',
      header: t('calls.logs.table.duration'),
      width: '11%',
      render: (row) => <span className="omni-call-cell__value" dir="ltr">{formatDuration(row.duration)}</span>,
    },
    {
      key: 'status',
      header: t('calls.logs.table.status'),
      width: '14%',
      render: (row) => (
        <Pill tone={LOG_TONES[row.status]} size="sm" dot>
          {t(`calls.logs.status.${row.status}`)}
        </Pill>
      ),
    },
    {
      key: 'date',
      header: t('calls.logs.table.date'),
      width: '14%',
      render: (row) => (
        <span className="omni-call-cell__text">
          <span className="omni-call-cell__value">{text.day(row.at)}</span>
          <span className="omni-call-cell__sub">{text.clock(row.at)}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('calls.logs.table.actions')}</span>,
      width: '17%',
      render: (row) => (
        <span className="omni-call-actions">
          <Button size="sm" onClick={() => onView(row)}>
            {t('calls.logs.details')}
          </Button>
          <Menu size="lg" placement="auto" label={t('calls.logs.actions.more', { name: row.caller ?? formatPhone(row.phone) })} items={menuItems(row)} />
        </span>
      ),
    },
  ]

  return (
    <DataTable
      label={t('calls.logs.title')}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={empty}
      minWidth={860}
      className="omni-calls-table"
    />
  )
}

export default CallLogTable
