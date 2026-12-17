// =============================================================
// Overview — Loading (Figma): the same grid with grey placeholder bars.
// Card titles stay visible; only the data is replaced (GAP-014).
// Hidden from screen readers – the page announces "Loading…" instead.
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel from '@/shared/components/Panel/Panel'
import { AdminCard } from './AdminCard'

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

function Lines({ count = 6 }) {
  return (
    <div className="omni-admin-skeleton__lines">
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} className="omni-admin-bone--line" />
      ))}
    </div>
  )
}

function People() {
  return (
    <div className="omni-admin-skeleton__people">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className="omni-admin-skeleton__person">
          <Bone className="omni-admin-bone--avatar" />
          <span>
            <Bone className="omni-admin-bone--name" />
            <Bone className="omni-admin-bone--detail" />
          </span>
        </span>
      ))}
    </div>
  )
}

function OverviewSkeleton() {
  const { t } = useTranslation()
  const card = (key) => ({ title: t(`admin.overview.${key}.title`), subtitle: t(`admin.overview.${key}.subtitle`, { defaultValue: '' }) || undefined })

  return (
    <div className="omni-admin-overview__body" aria-hidden="true">
      <section className="omni-admin-overview__kpis">
        {Array.from({ length: 4 }, (_, i) => (
          <Panel key={i} className="omni-admin-kpi">
            <Bone className="omni-admin-bone--label" />
            <Bone className="omni-admin-bone--value" />
            <Bone className="omni-admin-bone--caption" />
          </Panel>
        ))}
      </section>
      <div className="omni-admin-overview__row">
        <AdminCard {...card('signups')}>
          <Bone className="omni-admin-bone--chart" />
        </AdminCard>
        <AdminCard {...card('types')}>
          <Lines />
        </AdminCard>
      </div>
      <div className="omni-admin-overview__row">
        <AdminCard {...card('volume')}>
          <Bone className="omni-admin-bone--chart" />
        </AdminCard>
        <AdminCard {...card('agents')}>
          <Lines />
        </AdminCard>
      </div>
      <div className="omni-admin-overview__row omni-admin-overview__row--halves">
        <AdminCard {...card('companies')}>
          <People />
        </AdminCard>
        <AdminCard {...card('activity')}>
          <People />
        </AdminCard>
      </div>
    </div>
  )
}

export default OverviewSkeleton
