// =============================================================
// Overview lists (Figma "Overview")
//   <TopAgents />                      empty until the API has companies /
//                                      completed tasks (GAP-008)
//   <NewCompanies companies={…} />     latest sign-ups + plan pill
//                                      ("No plan" grey, any plan green)
//   <RecentActivity />                 empty until the API has real activity
// "View all" of New companies opens /admin/companies (GAP-C18); Top agents'
// stays disabled until its page exists.
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Avatar from '@/shared/components/Avatar/Avatar'
import Pill from '@/shared/components/Pill/Pill'
import { PanelLink } from '@/shared/components/Panel/Panel'
import { AdminCard, CardEmpty } from './AdminCard'
import { ADMIN_ROUTES } from '../admin.routes'

// `to` → opens that page; without it the link waits for its page (disabled)
function ViewAll({ arrow = false, to }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <PanelLink
      arrow={arrow}
      disabled={!to}
      className="omni-admin-card__link"
      title={to ? undefined : t('admin.overview.comingSoon')}
      onClick={to ? () => navigate(to) : undefined}
    >
      {t('admin.overview.viewAll')}
    </PanelLink>
  )
}

// Always empty for now: the API has no companies / completed tasks per agent (GAP-008)
export function TopAgents() {
  const { t } = useTranslation()

  return (
    <AdminCard title={t('admin.overview.agents.title')} subtitle={t('admin.overview.agents.subtitle')} action={<ViewAll />}>
      <CardEmpty icon="bar-chart" title={t('admin.overview.agents.empty')} />
    </AdminCard>
  )
}

export function NewCompanies({ companies }) {
  const { t } = useTranslation()

  return (
    <AdminCard title={t('admin.overview.companies.title')} action={<ViewAll arrow to={ADMIN_ROUTES.companies} />}>
      {companies.length === 0 ? (
        <CardEmpty large icon="building" title={t('admin.overview.companies.empty')} text={t('admin.overview.companies.emptyText')} />
      ) : (
        <ul className="omni-admin-list omni-admin-list--divided">
          {companies.map((company) => (
            <li key={company.id} className="omni-admin-list__row">
              <Avatar name={company.name} size={32} />
              <span className="omni-admin-list__text">
                <bdi className="omni-admin-list__title">{company.name}</bdi>
                <bdi className="omni-admin-list__detail" dir="ltr">
                  {company.email}
                </bdi>
              </span>
              <Pill tone={company.plan ? 'green' : 'neutral'} size="sm" dot>
                {company.plan ?? t('admin.overview.companies.noPlan')}
              </Pill>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  )
}

// Always empty for now: the API's orders have no customer ("Unknown") and
// no other activity types, so nothing is shown (decision 2026-12-17)
export function RecentActivity() {
  const { t } = useTranslation()

  return (
    <AdminCard title={t('admin.overview.activity.title')}>
      <CardEmpty large icon="bar-chart" title={t('admin.overview.activity.empty')} text={t('admin.overview.activity.emptyText')} />
    </AdminCard>
  )
}
