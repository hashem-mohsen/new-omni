// =============================================================
// <CampaignStatus /> – status pill (+ gold progress bar while active)
//   <CampaignStatus status="active" campaign={c} />
// Colour + icon + label, so it never relies on colour alone.
// =============================================================
import Pill from '@/shared/components/Pill/Pill'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import { STATUS_STYLE, elapsedPercent } from '../campaigns.utils'
import { useCampaignText } from '../useCampaignText'

function CampaignStatus({ status, campaign, showProgress = true }) {
  const { statusLabel, timing } = useCampaignText()
  const style = STATUS_STYLE[status]

  return (
    <span className="omni-campaign-status">
      <Pill tone={style.tone} icon={style.icon} dot={style.dot} dashed={style.dashed}>
        {statusLabel(status)}
      </Pill>
      {showProgress && status === 'active' && campaign && (
        <ProgressBar value={elapsedPercent(campaign)} tone="amber" label={timing(campaign)?.text} />
      )}
    </span>
  )
}

export default CampaignStatus
