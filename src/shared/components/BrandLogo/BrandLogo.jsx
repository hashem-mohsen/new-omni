// =============================================================
// <BrandLogo /> – the green "O" square (sidebar header)
// -------------------------------------------------------------
// TEMPORARY markup: replace with the real logo SVG from Figma later
// (only this file changes – every place using <BrandLogo /> updates).
// Usage:
//   <BrandLogo />            28px (default)
//   <BrandLogo size={32} />
// =============================================================
import { useTranslation } from 'react-i18next'
import './BrandLogo.scss'

function BrandLogo({ size = 28, className = '' }) {
  const { t } = useTranslation()

  return (
    <span
      className={`omni-brand-logo ${className}`}
      style={{ '--omni-logo-size': `${size}px` }}
      role="img"
      aria-label={t('app.name')}
    >
      O
    </span>
  )
}

export default BrandLogo
