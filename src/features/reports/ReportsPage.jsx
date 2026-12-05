// =============================================================
// <ReportsPage /> – Figma "Reports" (Default · Empty state · Date range picker
//   open · Export CSV · Export ready · Agent performance (drawer))
//   <TopBar /> (Dashboard / Reports) + date range · Export CSV
//   4 KPI cards · Message volume (bar chart) · Agent performance (table → drawer)
// Empty (no activity – ?demo=empty previews it, decision 20): "No activity to
// report yet" · Connect a channel (disabled until the Channels page exists,
// R-03) · Go to Inbox. Export CSV is disabled there.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import DateRangeMenu from '@/layout/TopBar/DateRangeMenu'
import { DEFAULT_DATE_RANGE } from '@/layout/TopBar/dateRange'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import { useApiData } from '@/shared/hooks/useApiData'
import { useFormat } from '@/shared/hooks/useFormat'
import { fromISODate } from '@/shared/utils/date'
import ReportKpis from './components/ReportKpis'
import MessageVolume from './components/MessageVolume'
import AgentPerformance from './components/AgentPerformance'
import AgentDrawer from './components/AgentDrawer'
import ExportDialog from './components/ExportDialog'
import { getReport } from './reports.api'
import '@/features/contacts/Contacts.scss'
import './Reports.scss'

function ReportsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { locale } = useFormat()
  const [params] = useSearchParams()
  const [range, setRange] = useState(DEFAULT_DATE_RANGE)
  const [exporting, setExporting] = useState(false)
  const [agentId, setAgentId] = useState(null)
  // TEMPORARY: /reports?demo=empty previews the first-time state
  const { data, error, reload } = useApiData(getReport, { start: range.start, end: range.end, empty: params.get('demo') === 'empty' })

  const isEmpty = data && !data.hasActivity
  const agent = data?.agents.find((item) => item.id === agentId) ?? null
  const rangeLabel =
    range.preset === 'custom'
      ? new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' }).formatRange(fromISODate(range.start), fromISODate(range.end))
      : t(`topbar.range.presets.${range.preset}`)

  return (
    <div className="omni-reports">
      <TopBar
        breadcrumb={[{ label: t('reports.title') }]}
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        actions={
          <>
            <DateRangeMenu value={range} onChange={setRange} />
            <Button size="lg" disabled={!data || isEmpty} onClick={() => setExporting(true)}>
              {t('reports.exportCsv')}
            </Button>
          </>
        }
      />

      {!data ? (
        <section className="omni-report-card" aria-busy={!error}>
          <EmptyState icon={error ? 'alert-triangle' : 'bar-chart'} title={t(error ? 'reports.loadError' : 'reports.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('reports.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      ) : isEmpty ? (
        <section className="omni-report-card omni-report-card--empty">
          <EmptyState
            className="omni-contacts-empty"
            illustration={
              <span className="omni-contacts-empty__icon omni-report-empty__icon" aria-hidden="true">
                <Icon name="bar-chart" size={20} />
              </span>
            }
            title={t('reports.empty.title')}
            description={t('reports.empty.description')}
          >
            <div className="omni-contacts-empty__actions">
              <Button variant="primary" disabled title={t('reports.empty.channelsSoon')}>
                {t('reports.empty.connect')}
              </Button>
              <Button onClick={() => navigate('/inbox')}>{t('reports.empty.inbox')}</Button>
            </div>
          </EmptyState>
        </section>
      ) : (
        <>
          <ReportKpis kpis={data.kpis} />
          <MessageVolume volume={data.volume} />
          <AgentPerformance agents={data.agents} openedId={agentId} onOpen={(item) => setAgentId(item.id)} />
        </>
      )}

      {agent && <AgentDrawer agent={agent} rangeLabel={rangeLabel} onClose={() => setAgentId(null)} />}
      {exporting && <ExportDialog range={range} onClose={() => setExporting(false)} />}
    </div>
  )
}

export default ReportsPage
