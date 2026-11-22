// =============================================================
// <PlatformMark /> – a messaging platform's round brand logo
//   <PlatformMark platform="whatsapp" />          16px
//   <PlatformMark platform="instagram" size={32} />
// Platforms with a logo file: whatsapp | instagram | messenger | tiktok
// Others (e.g. telegram) fall back to a coloured circle with a letter
// (colour: --omni-platform-<id>). Decorative – nearby text names the platform.
//
// The logos keep their real brand colours, so they are NOT loaded through
// <Icon /> (which turns every icon into a single currentColor).
// =============================================================
import { useId } from 'react'
import whatsapp from '@/assets/icons/watsapp.svg?raw'
import instagram from '@/assets/icons/instagram.svg?raw'
import messenger from '@/assets/icons/massenger.svg?raw'
import tiktok from '@/assets/icons/tiktok.svg?raw'
import './PlatformMark.scss'

// Size comes from CSS → drop the fixed width/height of the exported SVG
const stripSize = (svg) => svg.replace(/<svg[^>]*>/, (tag) => tag.replace(/\s(width|height)="[^"]*"/g, ''))

const LOGOS = {
  whatsapp: stripSize(whatsapp),
  instagram: stripSize(instagram),
  messenger: stripSize(messenger),
  tiktok: stripSize(tiktok),
}

const LETTERS = { whatsapp: 'W', instagram: 'I', messenger: 'M', telegram: 'T', tiktok: 'T' }

// The SVGs use ids for gradients / clip paths. When the same logo is on the
// page many times (lists, dropdowns), a hidden copy can break the others –
// so every instance gets its own ids.
const withUniqueIds = (svg, prefix) => svg.replace(/(id="|url\(#)([^")]+)/g, `$1${prefix}$2`)

function PlatformMark({ platform, size = 16, className = '' }) {
  const prefix = `pm${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-`
  const logo = LOGOS[platform]
  const style = { '--omni-mark-size': `${size}px`, '--omni-mark-bg': `var(--omni-platform-${platform})` }

  if (logo) {
    return (
      <span
        className={`omni-platform-mark omni-platform-mark--logo ${className}`}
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
