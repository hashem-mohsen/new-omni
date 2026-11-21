// =============================================================
// Side card on step 4: "Ready to create" (Figma D4)
//   when it starts + the status it will show · checklist (✓ / ⚠)
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import IconTile from '@/shared/components/IconTile/IconTile'
import { SideCard } from './WizardParts'
import { dateStatus, groupByPlatform } from '../../campaigns.utils'
import { daysBetween, today } from '@/shared/utils/date'
import { useCampaignText } from '../../useCampaignText'

function ReadyCard({ campaign, uncovered }) {
  const { t } = useTranslation()
  const { shortDate } = useCampaignText()
  const status = dateStatus(campaign)
  const channels = groupByPlatform(campaign.accountIds).length

  const when = {
    upcoming: {
      title: t('campaigns.wizard.ready.starts', {
        date: shortDate(campaign.startDate),
        count: daysBetween(today(), campaign.startDate),
      }),
      text: t('campaigns.wizard.ready.upcomingText'),
    },
    active: { title: t('campaigns.wizard.ready.liveTitle'), text: t('campaigns.wizard.ready.liveText') },
    completed: { title: t('campaigns.wizard.ready.pastTitle'), text: t('campaigns.wizard.ready.pastText') },
  }[status]

  const checks = [
    { ok: true, text: t('campaigns.wizard.ready.details') },
    { ok: true, text: t('campaigns.wizard.ready.accounts', { count: campaign.accountIds.length, channels }) },
    { ok: true, text: t('campaigns.wizard.ready.agents', { count: campaign.agentIds.length }) },
  ]
  if (uncovered.length) {
    checks.push({ ok: false, text: t('campaigns.wizard.ready.uncovered', { count: uncovered.length }), hint: t('campaigns.wizard.ready.optional') })
  }

  return (
    <SideCard title={t('campaigns.wizard.ready.title')}>
      {when && (
        <div className="omni-ready__when">
          <IconTile icon="calendar" tone={status === 'active' ? 'amber' : 'accent'} size={34} iconSize={16} />
          <span>
            <strong>{when.title}</strong>
            <span>{when.text}</span>
          </span>
        </div>
      )}

      <ul className="omni-ready__checks">
        {checks.map((check) => (
          <li key={check.text} className={check.ok ? 'is-ok' : 'is-warn'}>
            <Icon name={check.ok ? 'check' : 'alert-circle'} size={14} />
            <span>
              {check.text}
              {check.hint && <small>{check.hint}</small>}
            </span>
          </li>
        ))}
      </ul>
    </SideCard>
  )
}

export default ReadyCard
