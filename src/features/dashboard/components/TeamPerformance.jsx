// =============================================================
// Team Performance table
//   EMPLOYEE | CONVERSATIONS HANDLED | SALES GENERATED | TARGET ACHIEVEMENT
// Scrolls sideways on small screens (.table-responsive).
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel, { PanelLink } from '@/shared/components/Panel/Panel'
import Avatar from '@/shared/components/Avatar/Avatar'
import { useFormat } from '@/shared/hooks/useFormat'

function TeamPerformance({ members }) {
  const { t } = useTranslation()
  const format = useFormat()

  return (
    <Panel
      className="omni-team"
      title={t('dashboard.team.title')}
      action={<PanelLink>{t('dashboard.team.viewTeam')}</PanelLink>}
    >
      <div className="table-responsive">
        <table className="omni-team__table">
          <thead>
            <tr>
              <th scope="col">{t('dashboard.team.columns.employee')}</th>
              <th scope="col">{t('dashboard.team.columns.conversations')}</th>
              <th scope="col">{t('dashboard.team.columns.sales')}</th>
              <th scope="col">{t('dashboard.team.columns.target')}</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <th scope="row">
                  <span className="omni-team__person">
                    <Avatar name={member.name} color={member.color} size={28} />
                    <span className="omni-team__person-text">
                      <span className="omni-team__name">{member.name}</span>
                      <span className="omni-team__role">{t(`dashboard.team.roles.${member.role}`)}</span>
                    </span>
                  </span>
                </th>
                <td>{format.number(member.conversations)}</td>
                <td>{format.currency(member.sales)}</td>
                <td>
                  <span className="omni-team__target">
                    <span
                      className="omni-progress"
                      role="progressbar"
                      aria-label={`${member.name} – ${t('dashboard.team.columns.target')}`}
                      aria-valuenow={member.target}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span style={{ width: `${Math.min(member.target, 100)}%` }} />
                    </span>
                    <span className="omni-team__percent">{format.percent(member.target, 0)}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

export default TeamPerformance
