// =============================================================
// Overview KPI row (Figma: 4 cards, radius 16, padding 20, gap 14)
//   Active chats [💬]   1,284   Open conversations right now
// A value the API doesn't send yet shows "—" (Completed tasks – GAP-006).
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import { useFormat } from '@/shared/hooks/useFormat'

const KPIS = [
  { id: 'activeChats', icon: 'message-square', tone: 'indigo' },
  { id: 'aiAgents', icon: 'bot', tone: 'indigo' },
  { id: 'completedTasks', icon: 'check-circle', tone: 'indigo' },
  { id: 'whatsappAccounts', icon: 'calls', tone: 'amber' },
]

function OverviewKpis({ values }) {
  const { t } = useTranslation()
  const format = useFormat()

  return (
    <section className="omni-admin-overview__kpis" aria-label={t('admin.overview.kpis.label')}>
      {KPIS.map((kpi) => (
        <Panel key={kpi.id} as="article" className="omni-admin-kpi">
          <div className="omni-admin-kpi__top">
            <h2 className="omni-admin-kpi__label">{t(`admin.overview.kpis.${kpi.id}`)}</h2>
            <IconTile icon={kpi.icon} tone={kpi.tone} size={28} iconSize={14} />
          </div>
          <p className="omni-admin-kpi__value">{values[kpi.id] == null ? '—' : format.number(values[kpi.id])}</p>
          <p className="omni-admin-kpi__caption">{t(`admin.overview.kpis.${kpi.id}Caption`)}</p>
        </Panel>
      ))}
    </section>
  )
}

export default OverviewKpis
