// =============================================================
// <IconButton /> – a button that only shows an icon
// -------------------------------------------------------------
// `label` is required: it's read by screen readers and shown as
// the native tooltip, since there is no visible text.
// Usage:
//   <IconButton icon="more" label={t('sidebar.userMenu')} onClick={...} />
//   <IconButton icon="sidebar-toggle" label="..." iconSize={18} />
// Box size defaults to 28px; override with CSS where needed.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './IconButton.scss'

function IconButton({ icon, label, iconSize = 16, className = '', ...rest }) {
  return (
    <button type="button" className={`omni-icon-btn ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={iconSize} />
    </button>
  )
}

export default IconButton
