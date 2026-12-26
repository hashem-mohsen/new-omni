// =============================================================
// Website › Contact leads – table, drawer and dialog
// (Figma "Website · Contact leads — Default / Message / Delete message")
//   <LeadTable rows onView onDelete />
//       From (avatar, name / email) · Mobile (📞 chip) · Message (one line …) ·
//       Received ("Today, 10:12") · [View] [🗑]
//   <LeadDrawer lead onDelete onClose />
//       name / "Contact form message" · Message box (navy/50, full text) ·
//       Name · Email · Mobile · Received · [🗑 Delete]   [✉ Reply by email]
//       Reply by email opens mailto:<email> (GAP-L07).
//   <DeleteLeadDialog lead onDeleted onClose />
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import Drawer from '@/shared/components/Drawer/Drawer'
import { FieldError } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import Modal from '@/shared/components/Modal/Modal'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { deleteContactLead } from '../admin.api'
import { useLeadDates } from '../contactLeads.utils'

function Mobile({ value }) {
  if (!value) return '—'
  return (
    <span className="omni-admin-log__mobile" dir="ltr">
      <Icon name="calls" size={12} />
      {value}
    </span>
  )
}

export function LeadTable({ rows, onView, onDelete }) {
  const { t } = useTranslation()
  const dates = useLeadDates()

  const columns = [
    {
      key: 'from',
      header: t('admin.contactLeads.columns.from'),
      rowHeader: true,
      width: '30%',
      render: (lead) => (
        <span className="omni-admin-template">
          <Avatar name={lead.name || '?'} size={32} className="omni-admin-avatar--soft" />
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-list__title">{lead.name || '—'}</bdi>
            {lead.email && <bdi className="omni-admin-list__detail">{lead.email}</bdi>}
          </span>
        </span>
      ),
    },
    { key: 'mobile', header: t('admin.contactLeads.columns.mobile'), width: '16%', render: (lead) => <Mobile value={lead.mobile} /> },
    {
      key: 'message',
      header: t('admin.contactLeads.columns.message'),
      render: (lead) => (
        <bdi className="omni-admin-leads__message" title={lead.message}>
          {lead.message.replace(/\s+/g, ' ').trim() || '—'}
        </bdi>
      ),
    },
    { key: 'received', header: t('admin.contactLeads.columns.received'), width: '14%', render: (lead) => dates.received(lead.createdAt) },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.contactLeads.columns.actions')}</span>,
      align: 'end',
      width: 110,
      render: (lead) => (
        <span className="omni-admin-company__actions">
          <Button size="sm" onClick={() => onView(lead)}>
            {t('admin.contactLeads.actions.view')}
          </Button>
          <IconButton
            icon="trash"
            iconSize={15}
            label={t('admin.contactLeads.actions.delete', { name: lead.name })}
            className="omni-admin-delete-btn"
            onClick={() => onDelete(lead)}
          />
        </span>
      ),
    },
  ]

  return <DataTable label={t('admin.contactLeads.title')} columns={columns} rows={rows} rowKey={(lead) => lead.id} minWidth={860} className="omni-admin-companies__table" />
}

export function LeadDrawer({ lead, onDelete, onClose }) {
  const { t } = useTranslation()
  const dates = useLeadDates()
  const titleId = useId()

  const rows = [
    { id: 'name', value: <bdi>{lead.name || '—'}</bdi> },
    { id: 'email', value: lead.email ? <bdi dir="ltr">{lead.email}</bdi> : '—' },
    { id: 'mobile', value: lead.mobile ? <bdi dir="ltr">{lead.mobile}</bdi> : '—' },
    { id: 'received', value: dates.full(lead.createdAt) },
  ]

  return (
    <Drawer labelledBy={titleId} width={420} onClose={onClose} className="omni-admin-drawer">
      <div className="omni-admin-drawer__form">
        <header className="omni-admin-drawer__header">
          <div>
            <h2 id={titleId} className="omni-admin-drawer__title">
              <bdi>{lead.name || t('admin.contactLeads.details.unknown')}</bdi>
            </h2>
            <p className="omni-admin-drawer__subtitle">{t('admin.contactLeads.details.subtitle')}</p>
          </div>
          <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
        </header>

        <div className="omni-admin-drawer__body">
          <div className="omni-admin-order-amount">
            <span className="omni-admin-order-amount__label">{t('admin.contactLeads.details.message')}</span>
            <bdi className="omni-admin-leads__full-message">{lead.message.trim() || '—'}</bdi>
          </div>

          <dl className="omni-admin-order-details">
            {rows.map((row) => (
              <div key={row.id} className="omni-admin-order-details__row">
                <dt>{t(`admin.contactLeads.details.${row.id}`)}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <footer className="omni-admin-drawer__footer omni-admin-order-drawer__footer">
          <Button variant="danger" icon="trash" onClick={onDelete}>
            {t('admin.contactLeads.actions.deleteShort')}
          </Button>
          <Button variant="primary" icon="mail" disabled={!lead.email} onClick={() => (window.location.href = `mailto:${lead.email}`)}>
            {t('admin.contactLeads.actions.reply')}
          </Button>
        </footer>
      </div>
    </Drawer>
  )
}

export function DeleteLeadDialog({ lead, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteContactLead({ id: lead.id })
      onDeleted(lead)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.contactLeads.delete.title')}
      subtitle={t('admin.contactLeads.delete.text', { name: lead.name || t('admin.contactLeads.details.unknown') })}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.contactLeads.actions.deleteShort')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
