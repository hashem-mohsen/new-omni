// =============================================================
// Side card on steps 1–2: "Campaign summary" (Figma D1 / D2)
//   status it will get · name · type · dates · accounts (removable chips,
//   grouped by platform) · agents. Empty parts show a dashed placeholder.
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Chip from '@/shared/components/Chip/Chip'
import Icon from '@/shared/components/Icon/Icon'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import CampaignStatus from '../CampaignStatus'
import { SideCard } from './WizardParts'
import { dateStatus, durationDays, findAgent, groupByPlatform, hasValidDates } from '../../campaigns.utils'
import { useCampaignText } from '../../useCampaignText'

function Placeholder({ children }) {
  return (
    <p className="omni-summary__placeholder">
      <Icon name="clock" size={13} />
      {children}
    </p>
  )
}

function CampaignSummary({ campaign, step, onChange }) {
  const { t } = useTranslation()
  const { dateRange } = useCampaignText()
  const status = dateStatus(campaign)
  const groups = groupByPlatform(campaign.accountIds)
  const agents = campaign.agentIds.map(findAgent).filter(Boolean)
  const dash = '—'

  const removeAccount = (id) => onChange({ accountIds: campaign.accountIds.filter((item) => item !== id) })

  return (
    <SideCard
      title={t('campaigns.wizard.summary.title')}
      badge={status && <CampaignStatus status={status} showProgress={false} />}
    >
      <dl className="omni-summary">
        <div>
          <dt>{t('campaigns.wizard.review.name')}</dt>
          <dd>{campaign.name.trim() || dash}</dd>
        </div>
        <div>
          <dt>{t('campaigns.wizard.review.type')}</dt>
          <dd>{campaign.type ? t(`campaigns.types.${campaign.type}`) : dash}</dd>
        </div>
        <div>
          <dt>{t('campaigns.wizard.review.dates')}</dt>
          <dd>
            {hasValidDates(campaign)
              ? `${dateRange(campaign)} · ${t('campaigns.daysCount', { count: durationDays(campaign) })}`
              : dash}
          </dd>
        </div>

        <div>
          <dt>{t('campaigns.wizard.review.accounts')}</dt>
          <dd>
            {groups.length ? (
              <>
                {groups.map((group) => (
                  <div key={group.platform} className="omni-summary__group">
                    <span className="omni-summary__platform">
                      <PlatformMark platform={group.platform} size={15} />
                      {t(`campaigns.platforms.${group.platform}`)}
                      <span className="omni-summary__count">{group.accounts.length}</span>
                    </span>
                    <span className="omni-summary__chips">
                      {group.accounts.map((account) => (
                        <Chip
                          key={account.id}
                          onRemove={() => removeAccount(account.id)}
                          removeLabel={t('campaigns.wizard.summary.remove', { name: account.name })}
                        >
                          {account.name}
                        </Chip>
                      ))}
                    </span>
                  </div>
                ))}
                <div className="omni-summary__total">
                  <strong>{t('campaigns.wizard.footer.accounts', { count: campaign.accountIds.length })}</strong>
                  <Button variant="link" size="sm" onClick={() => onChange({ accountIds: [] })}>
                    {t('campaigns.wizard.summary.clearAll')}
                  </Button>
                </div>
              </>
            ) : (
              <Placeholder>{t(step === 0 ? 'campaigns.wizard.summary.nextStep' : 'campaigns.wizard.summary.noAccounts')}</Placeholder>
            )}
          </dd>
        </div>

        <div>
          <dt>{t('campaigns.wizard.review.agents')}</dt>
          <dd>
            {agents.length ? (
              <span className="omni-summary__chips">
                {agents.map((agent) => (
                  <Chip key={agent.id}>{agent.name}</Chip>
                ))}
              </span>
            ) : (
              <Placeholder>{t('campaigns.wizard.summary.afterAccounts')}</Placeholder>
            )}
          </dd>
        </div>
      </dl>
    </SideCard>
  )
}

export default CampaignSummary
