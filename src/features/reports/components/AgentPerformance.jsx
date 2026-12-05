// =============================================================
// "Agent performance" card – Figma (radius 16, padding 18 20 8)
//   Agent (avatar · name · role) | Assigned chats | Open now |
//   Completed tasks | Status (Online · At capacity · Away)
// A row opens the agent's drawer (decision 12) – the name is the button.
// 10 per page (decision 11); no sorting (not in Figma).
// =============================================================
import { useTranslation } from 'react-i18next'
import DataTable from '@/shared/components/DataTable/DataTable'
import Avatar from '@/shared/components/Avatar/Avatar'
import Pill from '@/shared/components/Pill/Pill'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { STATUS_TONES } from '../reports.utils'

function AgentPerformance({ agents, openedId, onOpen }) {
  const { t } = useTranslation()
  const pager = usePagination(agents, 10)

  const columns = [
    {
      key: 'agent',
      header: t('reports.agents.agent'),
      width: '34%',
      rowHeader: true,
      render: (agent) => (
        <button type="button" className="omni-report-agent" onClick={() => onOpen(agent)} aria-label={t('reports.agents.open', { name: agent.name })}>
          <Avatar name={agent.name} size={30} />
          <span className="omni-report-agent__text">
            <bdi className="omni-report-agent__name">{agent.name}</bdi>
            <span className="omni-report-agent__role">{t(`reports.roles.${agent.role}`)}</span>
          </span>
        </button>
      ),
    },
    { key: 'assigned', header: t('reports.agents.assigned'), width: '17%', render: (agent) => <span className="omni-report-num">{agent.assigned}</span> },
    { key: 'open', header: t('reports.agents.open_now'), width: '17%', render: (agent) => <span className="omni-report-num">{agent.open}</span> },
    { key: 'completed', header: t('reports.agents.completed'), width: '17%', render: (agent) => <span className="omni-report-num">{agent.completed}</span> },
    {
      key: 'status',
      header: t('reports.agents.status'),
      width: '15%',
      render: (agent) => (
        <Pill tone={STATUS_TONES[agent.status]} size="sm" dot>
          {t(`reports.agentStatus.${agent.status}`)}
        </Pill>
      ),
    },
  ]

  return (
    <section className="omni-report-card omni-report-card--table" aria-labelledby="report-agents-title">
      <h2 id="report-agents-title" className="omni-report-card__title">
        {t('reports.agents.title')}
      </h2>
      <DataTable
        label={t('reports.agents.title')}
        columns={columns}
        rows={pager.rows}
        rowKey={(agent) => agent.id}
        rowClassName={(agent) => (agent.id === openedId ? 'is-highlighted' : '')}
        empty={t('reports.agents.empty')}
        minWidth={720}
        className="omni-report-table"
      />
      <Pagination page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('reports.agents.pages')} />
    </section>
  )
}

export default AgentPerformance
