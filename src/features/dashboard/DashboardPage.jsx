// =============================================================
// <DashboardPage /> – "Home" workspace overview
// -------------------------------------------------------------
// Layout (Figma: vertical stack, gap 16):
//   <TopBar /> (Dashboard / Overview + date range)
//   4 KPI cards
//   connected channels
//   automation chart  |  recent activity
//   team performance table
// Data: /dashboard/overview for the selected range's number of days
// (dashboard.api.js). Loading / error as on the other pages (GAP-DB08); a new
// range keeps the current numbers on screen until it arrives.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import DateRangeMenu from '@/layout/TopBar/DateRangeMenu'
import { DEFAULT_DATE_RANGE, rangeDays } from '@/layout/TopBar/dateRange'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import { useApiData } from '@/shared/hooks/useApiData'
import KpiCard from './components/KpiCard'
import ConnectedChannels from './components/ConnectedChannels'
import AutomationPerformance from './components/AutomationPerformance'
import RecentActivity from './components/RecentActivity'
import TeamPerformance from './components/TeamPerformance'
import { getOverview } from './dashboard.api'
import './Dashboard.scss'

function DashboardPage() {
  const { t } = useTranslation()
  const [range, setRange] = useState(DEFAULT_DATE_RANGE)
  const days = rangeDays(range)
  const { data, error, reload } = useApiData(getOverview, { days })

  return (
    <div className="omni-dashboard">
      <TopBar
        breadcrumb={[{ label: t('dashboard.title') }]}
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        actions={<DateRangeMenu value={range} onChange={setRange} />}
      />

      {data ? (
        <>
          <section className="omni-dashboard__kpis" aria-label={t('dashboard.kpis.label')}>
            {data.kpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} range={days} />
            ))}
          </section>

          <ConnectedChannels channels={data.channels} />

          <div className="omni-dashboard__split">
            <AutomationPerformance data={data.automation} />
            <RecentActivity items={data.activity} />
          </div>

          <TeamPerformance members={data.team} currency={data.currency} />
        </>
      ) : (
        <EmptyState icon={error ? 'alert-triangle' : 'bar-chart'} title={t(error ? 'dashboard.loadError' : 'dashboard.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('dashboard.retry')}
            </Button>
          )}
        </EmptyState>
      )}
    </div>
  )
}

export default DashboardPage
