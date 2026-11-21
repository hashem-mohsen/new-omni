// =============================================================
// <FeatureCard /> – grey card: icon tile + title + short text
//   <FeatureCard icon="users" title="Pick the accounts" description="WhatsApp, Instagram…" />
// Figma "Benefit": 220 wide, radius 12, padding 16, gap 10, #F7F7F9.
// Lay several out with a grid / flex wrapper of your own.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './FeatureCard.scss'

function FeatureCard({ icon, title, description, className = '' }) {
  return (
    <div className={`omni-feature-card ${className}`}>
      <span className="omni-feature-card__icon" aria-hidden="true">
        <Icon name={icon} size={15} />
      </span>
      <p className="omni-feature-card__title">{title}</p>
      {description && <p className="omni-feature-card__text">{description}</p>}
    </div>
  )
}

export default FeatureCard
