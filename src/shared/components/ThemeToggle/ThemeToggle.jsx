// =============================================================
// <ThemeToggle /> – one button that switches light ⇄ dark
//   <ThemeToggle />                         38px outlined square (Figma header)
//   <ThemeToggle className="…" />           extra classes for placement
//   <ThemeToggle iconSize={18} />           icon size in px (default 17)
// Shows a moon in light mode (→ go dark) and a sun in dark mode (→ go light).
// Picking a mode saves it (useTheme), replacing "system" if it was set.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useTheme } from '@/shared/hooks/useTheme'
import './ThemeToggle.scss'

function ThemeToggle({ iconSize = 17, className = '' }) {
  const { t } = useTranslation()
  const { theme, setPreference } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = t(`theme.switchTo.${next}`)

  return (
    <button
      type="button"
      className={`omni-theme-toggle ${className}`}
      aria-label={label}
      title={label}
      onClick={() => setPreference(next)}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={iconSize} />
    </button>
  )
}

export default ThemeToggle
