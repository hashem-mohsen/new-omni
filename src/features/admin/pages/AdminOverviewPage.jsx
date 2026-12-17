// =============================================================
// Admin Overview – /admin/overview (Figma "Overview")
//   <TopBar /> Admin / Overview + "Last 12 months" + refresh
//   4 KPI cards
//   Company signups  | Message types
//   Message volume   | Top agents
//   New companies    | Recent activity
// States: loading (skeleton), error (retry), empty (each card's own).
// The API has no period parameter: the range select has one option and the
// refresh button loads the data again (GAP-015); the numbers stay on screen
// while it reloads.
// =============================================================
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import IconButton from '@/shared/components/IconButton/IconButton'
import Notice from '@/shared/components/Notice/Notice'
import Select from '@/shared/components/Select/Select'
import { useApiData } from '@/shared/hooks/useApiData'
import OverviewKpis from '../components/OverviewKpis'
import OverviewSkeleton from '../components/OverviewSkeleton'
import { CompanySignups, MessageTypes, MessageVolume } from '../components/OverviewCharts'
import { NewCompanies, RecentActivity, TopAgents } from '../components/OverviewLists'
import { ADMIN_ROUTES } from '../admin.routes'
import { getOverview } from '../admin.api'

function AdminOverviewPage() {
  const { t } = useTranslation()
  const { data, loading, error, reload } = useApiData(getOverview)

  const actions = (
    <>
      <Select
        label={t('admin.overview.range.label')}
        value="last12"
        options={[{ value: 'last12', label: t('admin.overview.range.last12') }]}
        onChange={() => {}}
        size="sm"
        align="end"
        className="omni-admin-overview__range"
      />
      <IconButton icon="refresh" label={t('admin.overview.refresh')} className="omni-admin-overview__refresh" disabled={loading} onClick={reload} />
    </>
  )

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('admin.overview.title') }]}
        title={t('admin.overview.title')}
        subtitle={t('admin.overview.subtitle')}
        actions={actions}
      />

      {data ? (
        <div className="omni-admin-overview__body">
          {/* A failed refresh keeps the last numbers on screen */}
          {error && <Notice tone="danger">{t('admin.overview.refreshError')}</Notice>}
          <OverviewKpis values={data.kpis} />
          <div className="omni-admin-overview__row">
            <CompanySignups data={data.signups} />
            <MessageTypes types={data.messageTypes} />
          </div>
          <div className="omni-admin-overview__row">
            <MessageVolume data={data.messageVolume} />
            <TopAgents />
          </div>
          <div className="omni-admin-overview__row omni-admin-overview__row--halves">
            <NewCompanies companies={data.companies} />
            <RecentActivity />
          </div>
        </div>
      ) : error ? (
        <EmptyState icon="alert-triangle" title={t('admin.overview.loadError')}>
          <Button variant="primary" onClick={reload}>
            {t('admin.overview.retry')}
          </Button>
        </EmptyState>
      ) : (
        <>
          <p className="visually-hidden" role="status">
            {t('admin.overview.loading')}
          </p>
          <OverviewSkeleton />
        </>
      )}
    </div>
  )
}

export default AdminOverviewPage
