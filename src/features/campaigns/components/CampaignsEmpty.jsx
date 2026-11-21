// =============================================================
// First-time empty state (Figma B · Campaigns — empty)
//   illustration · title · description
//   3 benefit cards · "Create your first campaign" · "Or start from:" templates
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FeatureCard from '@/shared/components/FeatureCard/FeatureCard'
import Button from '@/shared/components/Button/Button'
import Chip from '@/shared/components/Chip/Chip'
import { TEMPLATE_TYPES } from '../campaigns.mock'
import { findType } from '../campaigns.utils'

const BENEFITS = [
  { id: 'accounts', icon: 'users' },
  { id: 'agents', icon: 'user-check' },
  { id: 'dates', icon: 'calendar' },
]

function CampaignsEmpty() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <EmptyState icon="megaphone" title={t('campaigns.empty.title')} description={t('campaigns.empty.description')}>
      <div className="omni-campaigns-empty__benefits">
        {BENEFITS.map((benefit) => (
          <FeatureCard
            key={benefit.id}
            icon={benefit.icon}
            title={t(`campaigns.empty.benefits.${benefit.id}.title`)}
            description={t(`campaigns.empty.benefits.${benefit.id}.text`)}
          />
        ))}
      </div>

      <Button variant="primary" size="xl" icon="plus" onClick={() => navigate('/campaigns/new')}>
        {t('campaigns.empty.cta')}
      </Button>

      <div className="omni-campaigns-empty__templates">
        <span>{t('campaigns.empty.startFrom')}</span>
        {TEMPLATE_TYPES.map((type) => (
          <Chip key={type} variant="pill" icon={findType(type).icon} onClick={() => navigate(`/campaigns/new?type=${type}`)}>
            {t(`campaigns.types.${type}`)}
          </Chip>
        ))}
      </div>
    </EmptyState>
  )
}

export default CampaignsEmpty
