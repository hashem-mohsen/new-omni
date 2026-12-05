// =============================================================
// <DashboardPage /> – "Home" workspace overview
// -------------------------------------------------------------
// Layout (Figma: vertical stack, gap 16):
//   <TopBar /> (Dashboard / Overview + date range)
//   4 KPI cards
//   connected channels
//   automation chart  |  recent activity
//   team performance table
// Data comes from dashboard.mock.js for now.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import DateRangeMenu from '@/layout/TopBar/DateRangeMenu'
import { DEFAULT_DATE_RANGE, rangeDays } from '@/layout/TopBar/dateRange'
import KpiCard from './components/KpiCard'
import ConnectedChannels from './components/ConnectedChannels'
import AutomationPerformance from './components/AutomationPerformance'
import RecentActivity from './components/RecentActivity'
import TeamPerformance from './components/TeamPerformance'
import {
  MOCK_ACTIVITY,
  MOCK_AUTOMATION,
  MOCK_CHANNELS,
  MOCK_KPIS,
  MOCK_TEAM,
} from './dashboard.mock'
import './Dashboard.scss'

function DashboardPage() {
  const { t } = useTranslation()
  const [range, setRange] = useState(DEFAULT_DATE_RANGE)

  return (
    <div className="omni-dashboard">
      <TopBar
        breadcrumb={[{ label: t('dashboard.title') }]}
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        actions={<DateRangeMenu value={range} onChange={setRange} />}
      />

      <section className="omni-dashboard__kpis" aria-label={t('dashboard.kpis.label')}>
        {MOCK_KPIS.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} range={rangeDays(range)} />
        ))}
      </section>

      <ConnectedChannels channels={MOCK_CHANNELS} />

      <div className="omni-dashboard__split">
        <AutomationPerformance data={MOCK_AUTOMATION} />
        <RecentActivity items={MOCK_ACTIVITY} />
      </div>

      <TeamPerformance members={MOCK_TEAM} />
    </div>
  )
}

export default DashboardPage
