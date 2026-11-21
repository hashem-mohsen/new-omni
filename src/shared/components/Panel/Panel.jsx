// =============================================================
// <Panel /> – the dashboard card: surface + border + optional header
// -------------------------------------------------------------
//   <Panel title="Recent Activity" action={<PanelLink …/>}>…</Panel>
//   <Panel as="article">…</Panel>          (no header)
// <PanelLink /> – the small "View all →" link in a panel header.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Panel.scss'

export function PanelLink({ children, arrow = true, className = '', ...rest }) {
  return (
    <button type="button" className={`omni-panel__link ${className}`} {...rest}>
      {children}
      {arrow && <Icon name="arrow-right" size={13} flipRtl />}
    </button>
  )
}

function Panel({ as: Tag = 'section', title, action, className = '', children, ...rest }) {
  return (
    <Tag className={`omni-panel ${className}`} {...rest}>
      {(title || action) && (
        <header className="omni-panel__header">
          {title && <h2 className="omni-panel__title">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </Tag>
  )
}

export default Panel
