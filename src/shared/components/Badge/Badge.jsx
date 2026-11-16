// =============================================================
// <Badge /> – small count pill or status dot
// -------------------------------------------------------------
// Usage:
//   <Badge count={24} />                 yellow pill "24" (sidebar: Inbox)
//   <Badge count={150} max={99} />       shows "99+"
//   <Badge dot />                        small dot (collapsed sidebar)
//   <Badge dot color="brand" />          green dot
// Colors map to theme tokens: "warning" (default) | "brand"
// =============================================================
import './Badge.scss'

function Badge({ count, max = 99, dot = false, color = 'warning', className = '' }) {
  // Nothing to show: no dot and no positive count
  if (!dot && !(count > 0)) return null

  const classes = ['omni-badge', `omni-badge--${color}`, dot && 'omni-badge--dot', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} aria-hidden={dot || undefined}>
      {!dot && (count > max ? `${max}+` : count)}
    </span>
  )
}

export default Badge
