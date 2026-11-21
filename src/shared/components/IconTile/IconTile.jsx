// =============================================================
// <IconTile /> – small rounded square holding an icon or a letter
// -------------------------------------------------------------
//   <IconTile icon="zap" />                     accent tile (KPI cards)
//   <IconTile letter="W" tone="green" />        channel tile
//   <IconTile icon="alert-triangle" tone="red" size={30} />
// Tones: accent | green | blue | pink | indigo | amber | red
// (colors come from --omni-tone-* tokens in _theme.scss)
// Decorative – the text next to it carries the meaning.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './IconTile.scss'

function IconTile({ icon, letter, tone = 'accent', size = 31, iconSize = 16, className = '' }) {
  return (
    <span
      className={`omni-icon-tile omni-icon-tile--${tone} ${className}`}
      style={{ '--omni-tile-size': `${size}px` }}
      aria-hidden="true"
    >
      {icon ? <Icon name={icon} size={iconSize} /> : letter}
    </span>
  )
}

export default IconTile
