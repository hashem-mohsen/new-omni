// =============================================================
// <EmptyState /> – centred "nothing here yet" block
//   <EmptyState
//     illustration={<MyIllustration />}     // or icon="megaphone" for the default art
//     title="Create your first campaign"
//     description="A campaign groups the accounts…"
//   >
//     …benefit cards, buttons, links (rendered below, centred)
//   </EmptyState>
// Default art (Figma): stacked cards + navy circle with the icon + gold sparkle.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './EmptyState.scss'

function EmptyIllustration({ icon }) {
  return (
    <div className="omni-empty__art" aria-hidden="true">
      <span className="omni-empty__card omni-empty__card--back" />
      <span className="omni-empty__card omni-empty__card--front">
        <span />
        <span />
        <span />
      </span>
      <span className="omni-empty__badge">
        <Icon name={icon} size={20} />
      </span>
      <span className="omni-empty__spark">
        <Icon name="sparkles" size={11} />
      </span>
    </div>
  )
}

function EmptyState({ icon = 'inbox', illustration, title, description, className = '', children }) {
  return (
    <section className={`omni-empty ${className}`}>
      {illustration ?? <EmptyIllustration icon={icon} />}
      <h2 className="omni-empty__title">{title}</h2>
      {description && <p className="omni-empty__description">{description}</p>}
      {children && <div className="omni-empty__content">{children}</div>}
    </section>
  )
}

export default EmptyState
