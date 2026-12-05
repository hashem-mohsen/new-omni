// =============================================================
// KPI row – Figma "Reports" (4 cards: radius 16, padding 18, gap 6)
//   Active conversations · Completed tasks · Connected WhatsApp accounts · Messages
//   label · big number · line under it:
//     green "+12% vs. previous period" (red when negative – decision 09)
//     muted "9 due today" / "All connections healthy" (red "1 needs attention")
// =============================================================
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'

function Kpi({ label, value, note, tone = 'muted' }) {
  return (
    <article className="omni-report-kpi">
      <h2 className="omni-report-kpi__label">{label}</h2>
      <p className="omni-report-kpi__value">{value}</p>
      <p className={`omni-report-kpi__note is-${tone}`}>{note}</p>
    </article>
  )
}

function ReportKpis({ kpis }) {
  const { t } = useTranslation()
  const { number, compact } = useFormat()
  const delta = (value) => ({
    note: t('reports.kpis.vsPrevious', { value: `${value >= 0 ? '+' : '−'}${Math.abs(value)}%` }),
    tone: value >= 0 ? 'positive' : 'negative',
  })
  const { whatsappAccounts } = kpis

  return (
    <section className="omni-report-kpis" aria-label={t('reports.kpis.label')}>
      <Kpi label={t('reports.kpis.activeConversations')} value={number(kpis.activeConversations.value)} {...delta(kpis.activeConversations.delta)} />
      <Kpi label={t('reports.kpis.completedTasks')} value={number(kpis.completedTasks.value)} note={t('reports.kpis.dueToday', { count: kpis.completedTasks.dueToday })} />
      <Kpi
        label={t('reports.kpis.whatsappAccounts')}
        value={number(whatsappAccounts.value)}
        note={whatsappAccounts.needsAttention ? t('reports.kpis.needsAttention', { count: whatsappAccounts.needsAttention }) : t('reports.kpis.healthy')}
        tone={whatsappAccounts.needsAttention ? 'negative' : 'muted'}
      />
      <Kpi label={t('reports.kpis.messages')} value={compact(kpis.messages.value)} {...delta(kpis.messages.delta)} />
    </section>
  )
}

export default ReportKpis
