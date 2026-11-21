// =============================================================
// Automation Performance
//   [ chart: successful (area) + failed (dashed) per day ] | summary
// The summary column doubles as the chart legend (swatches).
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel, { PanelLink } from '@/shared/components/Panel/Panel'
import TrendChart from '@/shared/components/charts/TrendChart'
import { useFormat } from '@/shared/hooks/useFormat'

// Monday 2024-01-01 → localized short weekday for day index 0..6
const weekdayDate = (day) => new Date(2024, 0, 1 + day)

function AutomationPerformance({ data }) {
  const { t } = useTranslation()
  const format = useFormat()
  const { summary, daily } = data

  const weekday = new Intl.DateTimeFormat(format.locale, { weekday: 'short' })
  const series = [
    { key: 'successful', label: t('dashboard.automation.successful'), variant: 'area' },
    { key: 'failed', label: t('dashboard.automation.failed'), variant: 'dashed', tone: 'negative' },
  ]

  return (
    <Panel
      className="omni-automation"
      title={t('dashboard.automation.title')}
      action={<PanelLink>{t('dashboard.automation.viewWorkflows')}</PanelLink>}
    >
      <div className="omni-automation__body">
        <TrendChart
          data={daily}
          series={series}
          xLabel={(row) => weekday.format(weekdayDate(row.day))}
          formatValue={format.number}
          formatTick={format.compact}
          height={270}
          label={t('dashboard.automation.chartLabel')}
        />

        <dl className="omni-automation__stats">
          <div className="omni-automation__pair">
            <div className="omni-stat">
              <dt>{t('dashboard.automation.activeWorkflows')}</dt>
              <dd>{format.number(summary.activeWorkflows)}</dd>
            </div>
            <div className="omni-stat">
              <dt>
                <span className="omni-stat__swatch" />
                {t('dashboard.automation.successful')}
              </dt>
              <dd>{format.number(summary.successful)}</dd>
            </div>
          </div>

          <div className="omni-stat omni-stat--negative">
            <dt>
              <span className="omni-stat__swatch is-dashed" />
              {t('dashboard.automation.failed')}
            </dt>
            <dd>{format.number(summary.failed)}</dd>
          </div>

          <div className="omni-stat">
            <dt>{t('dashboard.automation.successRate')}</dt>
            <dd>{format.percent(summary.successRate)}</dd>
            <div
              className="omni-progress omni-progress--positive"
              role="progressbar"
              aria-label={t('dashboard.automation.successRate')}
              aria-valuenow={summary.successRate}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${summary.successRate}%` }} />
            </div>
          </div>
        </dl>
      </div>
    </Panel>
  )
}

export default AutomationPerformance
