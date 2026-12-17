// =============================================================
// Companies table (Figma "Companies · List — Default")
//   Company (avatar, name, email) · Mobile · Plan · Plan expires · Timezone ·
//   [Edit] [⋯ Edit company / Log in as company / Delete company]
// Built on the shared <DataTable />; row actions use the shared <Menu />.
// An expired plan shows its date in red (GAP-C07).
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import { isExpired, planTone } from '../companies.utils'
import { useExpiryDate } from '../useExpiryDate'

export function PlanPill({ plan }) {
  const { t } = useTranslation()
  return (
    <Pill tone={planTone(plan)} icon={plan ? 'award' : undefined} size="sm">
      {plan ? plan.title : t('admin.companies.noPlan')}
    </Pill>
  )
}

function CompanyTable({ rows, onEdit, onLogin, onDelete }) {
  const { t } = useTranslation()
  const expiry = useExpiryDate()

  const columns = [
    {
      key: 'company',
      header: t('admin.companies.columns.company'),
      rowHeader: true,
      width: '28%',
      render: (company) => (
        <span className="omni-admin-company">
          <Avatar name={company.name} size={32} />
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-list__title">{company.name}</bdi>
            <bdi className="omni-admin-list__detail" dir="ltr">
              {company.email}
            </bdi>
          </span>
        </span>
      ),
    },
    {
      key: 'mobile',
      header: t('admin.companies.columns.mobile'),
      render: (company) => <bdi dir="ltr">{company.mobile || '—'}</bdi>,
    },
    { key: 'plan', header: t('admin.companies.columns.plan'), render: (company) => <PlanPill plan={company.plan} /> },
    {
      key: 'expires',
      header: t('admin.companies.columns.expires'),
      render: (company) => (
        <span className={isExpired(company) ? 'omni-admin-company__expired' : undefined} title={isExpired(company) ? t('admin.companies.expired') : undefined}>
          {expiry(company.plan ? company.planExpire : null)}
        </span>
      ),
    },
    { key: 'timezone', header: t('admin.companies.columns.timezone'), render: (company) => company.timezone || '—' },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.companies.columns.actions')}</span>,
      align: 'end',
      width: 110,
      render: (company) => (
        <span className="omni-admin-company__actions">
          <Button size="sm" onClick={() => onEdit(company)}>
            {t('admin.companies.actions.edit')}
          </Button>
          <Menu
            label={t('admin.companies.actions.more', { name: company.name })}
            size="lg"
            placement="auto"
            floating
            items={[
              { id: 'edit', label: t('admin.companies.actions.editCompany'), icon: 'pencil', onSelect: () => onEdit(company) },
              { id: 'login', label: t('admin.companies.actions.login'), icon: 'log-in', onSelect: () => onLogin(company) },
              { id: 'delete', label: t('admin.companies.actions.delete'), icon: 'trash', danger: true, divider: true, onSelect: () => onDelete(company) },
            ]}
          />
        </span>
      ),
    },
  ]

  return <DataTable label={t('admin.companies.title')} columns={columns} rows={rows} rowKey={(company) => company.uid} minWidth={900} className="omni-admin-companies__table" />
}

export default CompanyTable
