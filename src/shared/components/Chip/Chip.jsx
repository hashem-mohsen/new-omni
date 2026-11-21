// =============================================================
// <Chip /> – small labelled token
//   <Chip>VIP</Chip>                                         static tag
//   <Chip onRemove={…} removeLabel="Remove Orders">Orders</Chip>   with ✕
//   <Chip variant="pill" icon="tag" onClick={…}>Black Friday</Chip> (button, 32px round)
// variant: tag (22px, radius 6) | pill (32px, radius 16 – Figma template chips)
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Chip.scss'

function Chip({ variant = 'tag', icon, leading, onClick, onRemove, removeLabel, className = '', children }) {
  const classes = `omni-chip omni-chip--${variant} ${onClick ? 'is-button' : ''} ${className}`
  const content = (
    <>
      {leading}
      {icon && <Icon name={icon} size={variant === 'pill' ? 14 : 12} />}
      <bdi className="omni-chip__label">{children}</bdi>
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    )
  }

  return (
    <span className={classes}>
      {content}
      {onRemove && (
        <button type="button" className="omni-chip__remove" aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
          <Icon name="x" size={10} />
        </button>
      )}
    </span>
  )
}

export default Chip
