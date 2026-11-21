// =============================================================
// Step 4 · Review & create (Figma D4) – three <Panel /> cards, each with
// an "Edit" shortcut back to its step.
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel from '@/shared/components/Panel/Panel'
import Button from '@/shared/components/Button/Button'
import Chip from '@/shared/components/Chip/Chip'
import Avatar from '@/shared/components/Avatar/Avatar'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import { durationDays, findAgent, groupByPlatform, hasValidDates } from '../../campaigns.utils'
import { useCampaignText } from '../../useCampaignText'

function ReviewStep({ campaign, onEdit }) {
  const { t } = useTranslation()
  const { dateRange } = useCampaignText()
  const groups = groupByPlatform(campaign.accountIds)
  const agents = campaign.agentIds.map(findAgent).filter(Boolean)
  const dash = '—'

  const editButton = (step, section) => (
    <Button variant="ghost" size="sm" icon="pencil" onClick={() => onEdit(step)} aria-label={t('campaigns.wizard.review.editSection', { section })}>
      {t('campaigns.wizard.review.edit')}
    </Button>
  )

  const accountsTitle = `${t('campaigns.wizard.review.accounts')} · ${campaign.accountIds.length}`
  const agentsTitle = `${t('campaigns.wizard.review.agents')} · ${agents.length}`

  return (
    <section className="omni-wizard-step">
      <SectionHeading number={4} title={t('campaigns.wizard.review.heading')} subtitle={t('campaigns.wizard.review.subheading')} />

      <Panel title={t('campaigns.wizard.review.details')} action={editButton(0, t('campaigns.wizard.review.details'))}>
        <dl className="omni-review__facts">
          <div>
            <dt>{t('campaigns.wizard.review.name')}</dt>
            <dd>{campaign.name || dash}</dd>
          </div>
          <div>
            <dt>{t('campaigns.wizard.review.type')}</dt>
            <dd>{campaign.type ? t(`campaigns.types.${campaign.type}`) : dash}</dd>
          </div>
          <div>
            <dt>{t('campaigns.wizard.review.dates')}</dt>
            <dd>{hasValidDates(campaign) ? dateRange(campaign) : dash}</dd>
          </div>
          <div>
            <dt>{t('campaigns.wizard.review.duration')}</dt>
            <dd>{hasValidDates(campaign) ? t('campaigns.daysCount', { count: durationDays(campaign) }) : dash}</dd>
          </div>
        </dl>
        {campaign.description && (
          <dl className="omni-review__facts omni-review__facts--wide">
            <div>
              <dt>{t('campaigns.wizard.review.description')}</dt>
              <dd>{campaign.description}</dd>
            </div>
          </dl>
        )}
      </Panel>

      <Panel title={accountsTitle} action={editButton(1, t('campaigns.wizard.review.accounts'))}>
        {groups.length ? (
          <ul className="omni-review__groups">
            {groups.map((group) => (
              <li key={group.platform}>
                <span className="omni-review__platform">
                  <PlatformMark platform={group.platform} size={18} />
                  {t(`campaigns.platforms.${group.platform}`)} · {group.accounts.length}
                </span>
                <span className="omni-review__chips">
                  {group.accounts.map((account) => (
                    <Chip key={account.id}>{account.name}</Chip>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="omni-wizard__muted">{t('campaigns.noAccounts')}</p>
        )}
      </Panel>

      <Panel title={agentsTitle} action={editButton(2, t('campaigns.wizard.review.agents'))}>
        {agents.length ? (
          <ul className="omni-review__agents">
            {agents.map((agent) => (
              <li key={agent.id}>
                <Avatar name={agent.name} color={agent.color} size={28} />
                <span>
                  <strong>{agent.name}</strong>
                  <span>
                    {t('campaigns.accountsCount', {
                      count: agent.accountIds.filter((id) => campaign.accountIds.includes(id)).length,
                    })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="omni-wizard__muted">{t('campaigns.notAssigned')}</p>
        )}
      </Panel>
    </section>
  )
}

export default ReviewStep
