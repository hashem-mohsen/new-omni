// =============================================================
// <PlatformMark /> – small coloured circle with a messaging platform's letter
//   <PlatformMark platform="whatsapp" />          16px
//   <PlatformMark platform="telegram" size={20} />
// Platforms: whatsapp | instagram | messenger | telegram | tiktok
// Colours: --omni-platform-<id>. Decorative – nearby text names the platform.
// =============================================================
import './PlatformMark.scss'

const LETTERS = { whatsapp: 'W', instagram: 'I', messenger: 'M', telegram: 'T', tiktok: 'T' }

function PlatformMark({ platform, size = 16, className = '' }) {
  return (
    <span
      className={`omni-platform-mark ${className}`}
      style={{ '--omni-mark-size': `${size}px`, '--omni-mark-bg': `var(--omni-platform-${platform})` }}
      aria-hidden="true"
    >
      {LETTERS[platform] ?? '?'}
    </span>
  )
}

export default PlatformMark
