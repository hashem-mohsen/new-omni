// =============================================================
// <TopBar /> – page header shown on every page (Figma)
//   [🏠 Dashboard / Engage / • Campaigns]                  [🔔 | 🌙 | 🌐]
//   ┌──────────────────────────────────────────────────────────────┐
//   │ Campaigns                                  [page actions…]   │
//   │ Group the accounts, channels and agents…                     │
//   └──────────────────────────────────────────────────────────────┘
// Props:
//   breadcrumb   items after "Dashboard": [{ label, to? }] – the last one
//                is the current page
//   title        page <h1>;  subtitle  line under it
//   actions      page controls on the end of the header card
//                (date range, "Create campaign", a <Stepper />…)
// The bell has no action yet.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Badge from '@/shared/components/Badge/Badge'
import Breadcrumb from '@/shared/components/Breadcrumb/Breadcrumb'
import ThemeToggle from '@/shared/components/ThemeToggle/ThemeToggle'
import LanguageMenu from '@/shared/components/LanguageMenu/LanguageMenu'
import './TopBar.scss'

function TopBar({ breadcrumb = [], title, subtitle, actions, className = '' }) {
  const { t } = useTranslation()
  const items = [{ label: t('topbar.home'), to: '/', icon: 'house' }, ...breadcrumb]

  return (
    <div className={`omni-topbar ${className}`}>
      <div className="omni-topbar__bar">
        <Breadcrumb items={items} label={t('topbar.breadcrumb')} />

        <div className="omni-topbar__tools" role="group" aria-label={t('topbar.tools')}>
          <button type="button" className="omni-topbar__bell" aria-label={t('topbar.notifications')} title={t('topbar.notifications')}>
            <Icon name="bell" size={18} />
            <Badge dot className="omni-topbar__bell-dot" />
          </button>
          <span className="omni-topbar__divider" aria-hidden="true" />
          <ThemeToggle iconSize={18} />
          <span className="omni-topbar__divider" aria-hidden="true" />
          <LanguageMenu compact iconSize={18} />
        </div>
      </div>

      <header className="omni-topbar__header">
        <div className="omni-topbar__heading">
          <h1 className="omni-topbar__title">{title}</h1>
          {subtitle && <p className="omni-topbar__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="omni-topbar__actions">{actions}</div>}
      </header>
    </div>
  )
}

export default TopBar
