// =============================================================
// <Pill /> – small rounded status label (colour + icon + text)
//   <Pill tone="amber" dot>Active</Pill>
//   <Pill tone="blue" icon="clock">Upcoming</Pill>
//   <Pill tone="neutral" icon="pencil" dashed>Draft</Pill>
//   <Pill tone="green" size="sm">Active customer</Pill>
// tone: neutral | amber | blue | green | red | indigo | pink   (--omni-tone-* tokens)
// Meaning never relies on colour alone – always pass text.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Pill.scss'

function Pill({ tone = 'neutral', icon, dot = false, dashed = false, size = 'md', className = '', children }) {
  const classes = ['omni-pill', `omni-pill--${tone}`, `omni-pill--${size}`, dashed && 'omni-pill--dashed', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes}>
      {dot && <span className="omni-pill__dot" aria-hidden="true" />}
      {icon && <Icon name={icon} size={size === 'sm' ? 11 : 12} />}
      {children}
    </span>
  )
}

export default Pill
