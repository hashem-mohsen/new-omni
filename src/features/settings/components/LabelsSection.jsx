// =============================================================
// <LabelsSection /> – Figma "Settings — Labels"
//   table (radius 12): ● Label · Used on "86 contacts" · Created by · Edit
//   the label just created gets a soft background (Figma "Label created")
// No labels → empty state with "Create label" (S-09)
// <LabelChip />  "● Wholesale" (color at 12% + dot) – the preview chip
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'

export function LabelChip({ name, color }) {
  return (
    <span className="omni-label-chip" style={{ '--omni-label-color': color }}>
      <span className="omni-label-chip__dot" aria-hidden="true" />
      <bdi>{name}</bdi>
    </span>
  )
}

function LabelsSection({ labels, newId, onCreate, onEdit }) {
  const { t } = useTranslation()

  if (!labels.length) {
    return (
      <EmptyState
        className="omni-contacts-empty"
        illustration={
          <span className="omni-contacts-empty__icon omni-settings__empty-icon" aria-hidden="true">
            <Icon name="tag" size={18} />
          </span>
        }
        title={t('settings.labels.emptyTitle')}
        description={t('settings.labels.emptyText')}
      >
        <div className="omni-contacts-empty__actions">
          <Button variant="primary" onClick={onCreate}>
            {t('settings.labels.create')}
          </Button>
        </div>
      </EmptyState>
    )
  }

  const columns = [
    {
      key: 'name',
      header: t('settings.labels.label'),
      rowHeader: true,
      width: '36%',
      render: (label) => (
        <span className="omni-settings__label-name">
          <span className="omni-settings__dot" style={{ background: label.color }} aria-hidden="true" />
          <bdi>{label.name}</bdi>
        </span>
      ),
    },
    { key: 'usedOn', header: t('settings.labels.usedOn'), width: '24%', render: (label) => t('settings.labels.contacts', { count: label.usedOn }) },
    { key: 'createdBy', header: t('settings.labels.createdBy'), width: '26%', render: (label) => <bdi>{label.createdBy}</bdi> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('settings.actions')}</span>,
      align: 'end',
      render: (label) => (
        <Button size="sm" className="omni-settings__row-btn" onClick={() => onEdit(label)} aria-label={t('settings.labels.editNamed', { name: label.name })}>
          {t('settings.edit')}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      label={t('settings.labels.title')}
      className="omni-settings__table"
      columns={columns}
      rows={labels}
      rowKey={(label) => label.id}
      rowClassName={(label) => (label.id === newId ? 'is-highlighted' : '')}
      minWidth={620}
    />
  )
}

export default LabelsSection
