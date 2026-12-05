// =============================================================
// "Message volume" card – Figma (radius 16, padding 20, gap 16)
//   title + "Received and sent messages per day" | legend ■ Received ■ Sent
//   <BarChart /> 190 tall: one pair of bars per day (per week when the range
//   is longer than 31 days), a date under every other bar (decision 07),
//   tooltip with both values on hover (decision 08).
// =============================================================
import { useTranslation } from 'react-i18next'
import BarChart from '@/shared/components/charts/BarChart'
import { useFormat } from '@/shared/hooks/useFormat'
import { fromISODate } from '@/shared/utils/date'

function MessageVolume({ volume }) {
  const { t } = useTranslation()
  const { locale, number } = useFormat()
  const weekly = Boolean(volume[0]?.end)
  const short = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const full = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' })
  const every = Math.max(2, Math.ceil(volume.length / 8))

  const series = [
    { key: 'received', label: t('reports.volume.received'), tone: 'primary' },
    { key: 'sent', label: t('reports.volume.sent'), tone: 'accent' },
  ]

  return (
    <section className="omni-report-card" aria-labelledby="report-volume-title">
      <header className="omni-report-card__header">
        <div>
          <h2 id="report-volume-title" className="omni-report-card__title">
            {t('reports.volume.title')}
          </h2>
          <p className="omni-report-card__subtitle">{t(weekly ? 'reports.volume.subtitleWeekly' : 'reports.volume.subtitle')}</p>
        </div>
        <ul className="omni-report-legend">
          {series.map((s) => (
            <li key={s.key}>
              <span className={`omni-report-legend__swatch is-${s.tone}`} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      </header>

      <BarChart
        data={volume}
        series={series}
        label={t(weekly ? 'reports.volume.subtitleWeekly' : 'reports.volume.subtitle')}
        xLabel={(row, i) => (volume.length <= 2 || i % every === 0 ? short.format(fromISODate(row.date)) : null)}
        tooltipLabel={(row) => (row.end ? full.formatRange(fromISODate(row.date), fromISODate(row.end)) : full.format(fromISODate(row.date)))}
        formatValue={number}
      />
    </section>
  )
}

export default MessageVolume
