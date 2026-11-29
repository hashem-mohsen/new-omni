// =============================================================
// <Button /> – the app's button
// -------------------------------------------------------------
//   <Button variant="primary" icon="plus">Create campaign</Button>
//   <Button icon="eye" size="sm">View</Button>                 (secondary = outlined)
//   <Button variant="ghost" icon="more" iconOnly label="More actions" />
//   <Button iconEnd="arrow-right">Continue</Button>
// variant: primary | secondary | ghost | danger (outlined, red on hover)
//          | destructive (solid red – confirm a delete) | link (text only, no box)
// size:    sm 30px | md 34px | lg 40px | xl 44px | 2xl 54px
//          (Figma: 40 header, 44 empty state, 54 auth screens)
//   <Button variant="primary" size="2xl" pill loading={saving}>Sign in</Button>
// pill     → fully rounded ends
// loading  → spinner instead of the icon + disabled (keep the busy label as children)
// iconOnly → square button; `label` becomes aria-label + tooltip.
// Any other prop (onClick, disabled, type="submit"…) goes to <button>.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Button.scss'

const ICON_SIZES = { sm: 14, md: 15, lg: 16, xl: 16, '2xl': 18 }

function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconEnd,
  iconOnly = false,
  pill = false,
  loading = false,
  disabled,
  label,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const classes = [
    'omni-btn',
    `omni-btn--${variant}`,
    `omni-btn--${size}`,
    iconOnly && 'omni-btn--icon-only',
    pill && 'omni-btn--pill',
    loading && 'is-loading',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const iconSize = ICON_SIZES[size]

  return (
    <button
      type={type}
      className={classes}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="omni-btn__spinner" aria-hidden="true" />}
      {icon && !loading && <Icon name={icon} size={iconSize} flipRtl={icon.startsWith('arrow')} />}
      {!iconOnly && children}
      {iconEnd && <Icon name={iconEnd} size={iconSize} flipRtl={iconEnd.startsWith('arrow')} />}
    </button>
  )
}

export default Button
