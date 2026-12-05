// =============================================================
// <RolesSection /> – Figma "Settings — Roles & permissions"
//   table: Role (+ description) · Members · Access · Type pill · View | Edit
//   Access is computed from the permissions (S-11 / S-12)
//   Type: Default (#E7EBF6, navy) · Custom (#FBF3D6, amber)
//   Owner → View (read only, S-13); the others → Edit (/settings/roles/:id)
//   grey note: "The Owner role can't be edited or deleted…"
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import Pill from '@/shared/components/Pill/Pill'
import { roleAccessText } from '../settings.utils'

function RolesSection({ roles }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const columns = [
    {
      key: 'name',
      header: t('settings.roles.role'),
      rowHeader: true,
      width: '30%',
      render: (role) => (
        <span className="omni-settings__cell">
          <bdi className="omni-settings__cell-title">{role.name}</bdi>
          <span className="omni-settings__cell-text">{role.description}</span>
        </span>
      ),
    },
    { key: 'members', header: t('settings.roles.members'), width: '13%', render: (role) => t('settings.roles.memberCount', { count: role.members }) },
    { key: 'access', header: t('settings.roles.accessLabel'), width: '30%', render: (role) => roleAccessText(role, t) },
    {
      key: 'type',
      header: t('settings.roles.type'),
      width: '12%',
      render: (role) => (
        <Pill tone={role.type === 'custom' ? 'amber' : 'indigo'} dot size="sm">
          {t(`settings.roles.types.${role.type}`)}
        </Pill>
      ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('settings.actions')}</span>,
      render: (role) => (
        <Button
          size="sm"
          className="omni-settings__row-btn"
          onClick={() => navigate(`/settings/roles/${role.id}`)}
          aria-label={t(role.locked ? 'settings.roles.viewNamed' : 'settings.roles.editNamed', { name: role.name })}
        >
          {t(role.locked ? 'settings.view' : 'settings.edit')}
        </Button>
      ),
    },
  ]

  return (
    <>
      <DataTable label={t('settings.roles.title')} className="omni-settings__table" columns={columns} rows={roles} rowKey={(role) => role.id} minWidth={760} />
      <p className="omni-settings__note">{t('settings.roles.note')}</p>
    </>
  )
}

export default RolesSection
