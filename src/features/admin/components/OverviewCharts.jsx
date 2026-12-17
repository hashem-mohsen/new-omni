// =============================================================
// Overview charts (Figma "Overview")
//   <CompanySignups data={signups} />    stacked bars Paid (navy) + Free trial (gold)
//   <MessageVolume data={messageVolume} /> bars, messages per month
//   <MessageTypes types={messageTypes} />  share of each type; the bar length
//                                          is relative to the biggest type
// Months are Jan → Dec of the current year. Each card has its own empty state.
// =============================================================
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import { useFormat } from '@/shared/hooks/useFormat'
import { AdminCard, CardEmpty } from './AdminCard'
import AdminBarChart from './AdminBarChart'

// month 0 → "Jan" in the current language
function useMonthLabel() {
  const { locale } = useFormat()
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: 'short' })
    return (row) => format.format(new Date(2026, row.month, 1))
  }, [locale])
}

export function CompanySignups({ data }) {
  const { t } = useTranslation()
  const format = useFormat()
  const monthLabel = useMonthLabel()
  const isEmpty = data.every((row) => !row.paid && !row.trial)
  const series = [
    { key: 'paid', label: t('admin.overview.signups.paid'), tone: 'primary' },
    { key: 'trial', label: t('admin.overview.signups.trial'), tone: 'accent' },
  ]

  return (
    <AdminCard
      className="omni-admin-chart-card"
      title={t('admin.overview.signups.title')}
      subtitle={t('admin.overview.signups.subtitle')}
      action={
        <ul className="omni-admin-legend">
          {series.map((s) => (
            <li key={s.key}>
              <span className={`omni-admin-legend__dot omni-admin-legend__dot--${s.tone}`} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      }
    >
      {isEmpty ? (
        <CardEmpty icon="bar-chart" title={t('admin.overview.signups.empty')} />
      ) : (
        <AdminBarChart data={data} series={series} xLabel={monthLabel} formatValue={format.number} label={t('admin.overview.signups.subtitle')} />
      )}
    </AdminCard>
  )
}

export function MessageVolume({ data }) {
  const { t } = useTranslation()
  const format = useFormat()
  const monthLabel = useMonthLabel()
  const isEmpty = data.every((row) => !row.messages)

  return (
    <AdminCard className="omni-admin-chart-card" title={t('admin.overview.volume.title')} subtitle={t('admin.overview.volume.subtitle')}>
      {isEmpty ? (
        <CardEmpty icon="bar-chart" title={t('admin.overview.volume.empty')} />
      ) : (
        <AdminBarChart
          data={data}
          series={[{ key: 'messages', label: t('admin.overview.volume.messages'), tone: 'primary' }]}
          xLabel={monthLabel}
          formatValue={format.number}
          label={t('admin.overview.volume.subtitle')}
        />
      )}
    </AdminCard>
  )
}

export function MessageTypes({ types }) {
  const { t } = useTranslation()
  const format = useFormat()
  const biggest = Math.max(0, ...types.map((type) => type.share))

  return (
    <AdminCard title={t('admin.overview.types.title')} subtitle={t('admin.overview.types.subtitle')}>
      {biggest === 0 ? (
        <CardEmpty icon="bar-chart" title={t('admin.overview.types.empty')} />
      ) : (
        <ul className="omni-admin-types">
          {types.map((type, index) => {
            const name = t(`admin.overview.types.names.${type.id}`)
            return (
              <li key={type.id} className="omni-admin-types__row">
                <span className="omni-admin-types__name">{name}</span>
                <span className="omni-admin-types__share">{format.percent(type.share, 0)}</span>
                <ProgressBar
                  value={(type.share / biggest) * 100}
                  tone={index === 0 ? 'navy' : 'accent'}
                  label={`${name}: ${format.percent(type.share, 0)} (${format.number(type.count)})`}
                  className={`omni-admin-types__bar ${index === 0 ? '' : 'omni-admin-types__bar--soft'}`}
                />
              </li>
            )
          })}
        </ul>
      )}
    </AdminCard>
  )
}
