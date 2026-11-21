// =============================================================
// <Button /> – the app's button
// -------------------------------------------------------------
//   <Button variant="primary" icon="plus">Create campaign</Button>
//   <Button icon="eye" size="sm">View</Button>                 (secondary = outlined)
//   <Button variant="ghost" icon="more" iconOnly label="More actions" />
//   <Button iconEnd="arrow-right">Continue</Button>
// variant: primary | secondary | ghost | danger | link (text only, no box)
// size:    sm 30px | md 34px | lg 40px | xl 44px   (Figma: 40 header, 44 empty state)
// iconOnly → square button; `label` becomes aria-label + tooltip.
// Any other prop (onClick, disabled, type="submit"…) goes to <button>.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Button.scss'

const ICON_SIZES = { sm: 14, md: 15, lg: 16, xl: 16 }

function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconEnd,
  iconOnly = false,
  label,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const classes = ['omni-btn', `omni-btn--${variant}`, `omni-btn--${size}`, iconOnly && 'omni-btn--icon-only', className]
    .filter(Boolean)
    .join(' ')
  const iconSize = ICON_SIZES[size]

  return (
    <button
      type={type}
      className={classes}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      {...rest}
    >
      {icon && <Icon name={icon} size={iconSize} flipRtl={icon.startsWith('arrow')} />}
      {!iconOnly && children}
      {iconEnd && <Icon name={iconEnd} size={iconSize} flipRtl={iconEnd.startsWith('arrow')} />}
    </button>
  )
}

export default Button
