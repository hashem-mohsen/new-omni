// =============================================================
// Overview cards (Figma: radius 16, border 1px, padding 24, gap 18)
//   <AdminCard title="Company signups" subtitle="New companies per month" action={…}>…</AdminCard>
//   <CardEmpty icon="bar-chart" title="No signups yet" />               small (charts, lists)
//   <CardEmpty icon="building" title="No companies yet" text="…" large /> circle + text
// Built on the shared <Panel />.
// =============================================================
import Panel from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'

export function AdminCard({ title, subtitle, action, className = '', children, ...rest }) {
  return (
    <Panel className={`omni-admin-card ${className}`} {...rest}>
      <header className="omni-admin-card__header">
        <div className="omni-admin-card__heading">
          <h2 className="omni-admin-card__title">{title}</h2>
          {subtitle && <p className="omni-admin-card__subtitle">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </Panel>
  )
}

// `children` → actions under the text (e.g. "Clear search")
export function CardEmpty({ icon, title, text, large = false, children }) {
  return (
    <div className={`omni-admin-empty ${large ? 'omni-admin-empty--large' : ''}`}>
      <IconTile icon={icon} tone="indigo" size={large ? 48 : 28} iconSize={large ? 20 : 14} className="omni-admin-empty__icon" />
      <p className="omni-admin-empty__title">{title}</p>
      {text && <p className="omni-admin-empty__text">{text}</p>}
      {children && <div className="omni-admin-empty__actions">{children}</div>}
    </div>
  )
}
