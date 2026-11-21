// =============================================================
// Side card on step 3: "Account coverage" (Figma D3)
//   8 of 9 accounts have an agent + bar
//   warning listing accounts nobody handles + "Choose an agent"
//   selected agents (removable)
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import CampaignStatus from '../CampaignStatus'
import { SideCard } from './WizardParts'
import { dateStatus, findAgent } from '../../campaigns.utils'

function CoverageCard({ campaign, uncovered, onChange, onChooseAgent }) {
  const { t } = useTranslation()
  const status = dateStatus(campaign)
  const total = campaign.accountIds.length
  const covered = total - uncovered.length
  const agents = campaign.agentIds.map(findAgent).filter(Boolean)

  return (
    <SideCard
      title={t('campaigns.wizard.coverage.title')}
      badge={status && <CampaignStatus status={status} showProgress={false} />}
    >
      <p className="omni-coverage__count">
        <strong>{covered}</strong> {t('campaigns.wizard.coverage.of', { total })}
      </p>
      <ProgressBar value={total ? (covered / total) * 100 : 0} tone="amber" label={t('campaigns.wizard.coverage.title')} />

      {uncovered.length > 0 && (
        <Notice tone="warning" title={t('campaigns.wizard.coverage.uncovered', { count: uncovered.length })}>
          <ul className="omni-coverage__accounts">
            {uncovered.map((account) => (
              <li key={account.id}>
                <PlatformMark platform={account.platform} size={15} />
                <bdi>{account.name}</bdi>
              </li>
            ))}
          </ul>
          <Button size="sm" onClick={onChooseAgent}>
            {t('campaigns.wizard.coverage.choose')}
          </Button>
          <p className="omni-coverage__hint">{t('campaigns.wizard.coverage.canStill')}</p>
        </Notice>
      )}

      <h3 className="omni-side-card__subtitle">{t('campaigns.wizard.coverage.selected', { count: agents.length })}</h3>
      {agents.length ? (
        <ul className="omni-coverage__agents">
          {agents.map((agent) => (
            <li key={agent.id}>
              <Avatar name={agent.name} color={agent.color} size={24} />
              <span>{agent.name}</span>
              <Button
                variant="ghost"
                size="sm"
                icon="x"
                iconOnly
                label={t('campaigns.wizard.summary.remove', { name: agent.name })}
                onClick={() => onChange({ agentIds: campaign.agentIds.filter((id) => id !== agent.id) })}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="omni-wizard__muted">{t('campaigns.notAssigned')}</p>
      )}
    </SideCard>
  )
}

export default CoverageCard
