// =============================================================
// KPI card – Figma: 148px min height, radius 11, padding 16
//   [icon tile]                    30D
//   Total Conversations
//   12,842
//   ↑ 12.5%  vs. last period          ~sparkline~
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import Icon from '@/shared/components/Icon/Icon'
import Sparkline from '@/shared/components/charts/Sparkline'
import { useFormat } from '@/shared/hooks/useFormat'

function KpiCard({ kpi, range }) {
  const { t } = useTranslation()
  const format = useFormat()

  const value = kpi.format === 'currency' ? format.currency(kpi.value) : format.number(kpi.value)
  const isUp = kpi.delta >= 0

  return (
    <Panel as="article" className="omni-kpi">
      <div className="omni-kpi__top">
        <IconTile icon={kpi.icon} />
        <span className="omni-kpi__range">{t('dashboard.range.short', { count: range })}</span>
      </div>

      <h2 className="omni-kpi__label">{t(`dashboard.kpis.${kpi.id}`)}</h2>
      <p className="omni-kpi__value">{value}</p>

      <div className="omni-kpi__bottom">
        <p className="omni-kpi__delta">
          <span className={`omni-kpi__change ${isUp ? 'is-up' : 'is-down'}`}>
            <Icon name={isUp ? 'arrow-up' : 'arrow-down'} size={12} />
            {format.percent(Math.abs(kpi.delta))}
          </span>
          <span className="omni-kpi__vs">{t('dashboard.vsLastPeriod')}</span>
        </p>
        <Sparkline data={kpi.trend} className="omni-kpi__spark" />
      </div>
    </Panel>
  )
}

export default KpiCard
