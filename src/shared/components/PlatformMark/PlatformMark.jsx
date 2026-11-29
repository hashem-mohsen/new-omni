// =============================================================
// <PlatformMark /> – a messaging platform's round brand logo
//   <PlatformMark platform="whatsapp" />          16px
//   <PlatformMark platform="instagram" size={32} />
// Platforms with a logo file: whatsapp | instagram | messenger | tiktok
// Others (e.g. telegram) fall back to a coloured circle with a letter
// (colour: --omni-platform-<id>). Decorative – nearby text names the platform.
//
// variant="social" → Figma "Social Icons" (Color: Original), e.g. the
//   Contacts table: flat logos – Instagram is a monochrome glyph that follows
//   the text colour (readable in dark mode), Telegram / Messenger are the
//   official marks (assets/icons/social/*.svg).
//   <PlatformMark platform="telegram" variant="social" size={18} />
//
// variant="tile" → Figma "PlatformIcon" (Lead Sources): rounded square in the
//   platform colour with a white glyph. Platforms: instagram · facebook ("f") ·
//   tiktok · whatsapp · other (◇).
//   <PlatformMark platform="facebook" variant="tile" size={16} />
//
// The logos keep their real brand colours, so they are NOT loaded through
// <Icon /> (which turns every icon into a single currentColor).
// =============================================================
import { useId } from 'react'
import whatsapp from '@/assets/icons/watsapp.svg?raw'
import instagram from '@/assets/icons/instagram.svg?raw'
import messenger from '@/assets/icons/massenger.svg?raw'
import tiktok from '@/assets/icons/tiktok.svg?raw'
import socialInstagram from '@/assets/icons/social/insta.svg?raw'
import socialMessenger from '@/assets/icons/social/messanger.svg?raw'
import socialTelegram from '@/assets/icons/social/telegram.svg?raw'
import Icon from '@/shared/components/Icon/Icon'
import './PlatformMark.scss'

// Size comes from CSS → drop the fixed width/height of the exported SVG
const stripSize = (svg) => svg.replace(/<svg[^>]*>/, (tag) => tag.replace(/\s(width|height)="[^"]*"/g, ''))

const LOGOS = {
  whatsapp: stripSize(whatsapp),
  instagram: stripSize(instagram),
  messenger: stripSize(messenger),
  tiktok: stripSize(tiktok),
}

// "Social Icons" set – falls back to LOGOS for platforms without a flat version.
// The Instagram glyph is black in the export → currentColor (theme text colour).
const SOCIAL_LOGOS = {
  ...LOGOS,
  instagram: stripSize(socialInstagram).replace(/fill="#000100"/g, 'fill="currentColor"'),
  messenger: stripSize(socialMessenger),
  telegram: stripSize(socialTelegram),
}

// Tile glyphs (white, via <Icon>); facebook uses the letter "f" (decision L-10)
const TILE_GLYPHS = { instagram: 'glyph-instagram', tiktok: 'glyph-tiktok', whatsapp: 'glyph-whatsapp', other: 'diamond' }

const LETTERS = { whatsapp: 'W', instagram: 'I', messenger: 'M', telegram: 'T', tiktok: 'T' }

// The SVGs use ids for gradients / clip paths. When the same logo is on the
// page many times (lists, dropdowns), a hidden copy can break the others –
// so every instance gets its own ids.
const withUniqueIds = (svg, prefix) => svg.replace(/(id="|url\(#)([^")]+)/g, `$1${prefix}$2`)

function PlatformMark({ platform, size = 16, variant = 'round', className = '' }) {
  const prefix = `pm${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-`
  if (variant === 'tile') {
    const glyph = TILE_GLYPHS[platform]
    return (
      <span className={`omni-platform-mark omni-platform-mark--tile omni-platform-mark--tile-${platform} ${className}`} style={{ '--omni-mark-size': `${size}px` }} aria-hidden="true">
        {glyph ? <Icon name={glyph} size={Math.round(size * 0.62)} /> : platform === 'facebook' ? 'f' : (LETTERS[platform] ?? '?')}
      </span>
    )
  }
  const logo = (variant === 'social' ? SOCIAL_LOGOS : LOGOS)[platform]
  const style = { '--omni-mark-size': `${size}px`, '--omni-mark-bg': `var(--omni-platform-${platform})` }

  if (logo) {
    return (
      <span
        className={`omni-platform-mark omni-platform-mark--logo omni-platform-mark--${variant} ${className}`}
        style={style}
        aria-hidden="true"
        // Safe: the markup comes from our own local SVG files, not user input
        dangerouslySetInnerHTML={{ __html: withUniqueIds(logo, prefix) }}
      />
    )
  }

  return (
    <span className={`omni-platform-mark ${className}`} style={style} aria-hidden="true">
      {LETTERS[platform] ?? '?'}
    </span>
  )
}

export default PlatformMark
