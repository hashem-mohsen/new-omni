// =============================================================
// <Notice /> – tinted message box
//   <Notice>Runs for 11 days. It shows as Upcoming until Nov 20…</Notice>     info (blue)
//   <Notice tone="warning" icon="sparkles" title="4 agents already handle…"
//           action={<Button size="sm">Undo</Button>}>From your setup…</Notice>
//   <Notice tone="neutral">Status updates automatically…</Notice>
// tone: info | warning | success | danger | neutral
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Notice.scss'

const DEFAULT_ICONS = { info: 'info', warning: 'alert-circle', success: 'check', danger: 'alert-triangle', neutral: 'info' }

function Notice({ tone = 'info', icon, title, action, className = '', children }) {
  return (
    <div className={`omni-notice omni-notice--${tone} ${className}`}>
      <Icon name={icon ?? DEFAULT_ICONS[tone]} size={15} className="omni-notice__icon" />
      <div className="omni-notice__body">
        {title && <p className="omni-notice__title">{title}</p>}
        {children && <div className="omni-notice__text">{children}</div>}
      </div>
      {action && <div className="omni-notice__action">{action}</div>}
    </div>
  )
}

export default Notice
