// =============================================================
// <Icon /> – the single way to render an icon in the app
// -------------------------------------------------------------
// Usage:
//   <Icon name="home" />                    decorative (hidden from screen readers)
//   <Icon name="search" size={17} />        custom size in px (default 18 – Figma)
//   <Icon name="settings" label="Settings" />   meaningful icon → announced
//   <Icon name="chevron-right" flipRtl />   mirrored automatically in Arabic
//
// Color = the current text color, so style it with normal CSS / Bootstrap
// classes (e.g. className="text-primary").
// =============================================================
import { ICONS } from './iconRegistry'
import './Icon.scss'

function Icon({ name, size = 18, label, flipRtl = false, className = '', style, ...rest }) {
  const svg = ICONS[name]

  // Missing icon: warn in development instead of crashing the page
  if (!svg) {
    if (import.meta.env.DEV) console.warn(`[Icon] "${name}" not found in src/assets/icons`)
    return null
  }

  const classes = ['omni-icon', flipRtl && 'omni-icon--flip-rtl', className].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      style={{ '--omni-icon-size': `${size}px`, ...style }}
      // Accessibility: announce only when a label is given
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      // Safe: the markup comes from our own local SVG files, not user input
      dangerouslySetInnerHTML={{ __html: svg }}
      {...rest}
    />
  )
}

export default Icon
