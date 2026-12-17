// =============================================================
// <TopBar /> – page header shown on every page (Figma)
//   [🏠 Dashboard / Engage / • Campaigns]   [💎 Growth plan  🔔 | 🌙 | 🌐]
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
// The plan pill shows the subscription of the signed-in workspace
// (session `plan.title`), "Growth" until the API returns one. The bell has no action yet.
//   home         first breadcrumb item (default "Dashboard" → /dashboard);
//                the admin panel passes { label: 'Admin', to: '/admin' }
//   showPlan     false hides the plan pill (admin panel)
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Badge from '@/shared/components/Badge/Badge'
import Breadcrumb from '@/shared/components/Breadcrumb/Breadcrumb'
import ThemeToggle from '@/shared/components/ThemeToggle/ThemeToggle'
import LanguageMenu from '@/shared/components/LanguageMenu/LanguageMenu'
import { useSession } from '@/shared/session/sessionStore'
import { HOME_ROUTE } from '@/features/auth/auth.routes'
import './TopBar.scss'

function TopBar({ breadcrumb = [], title, subtitle, actions, home, showPlan = true, className = '' }) {
  const { t } = useTranslation()
  const { plan } = useSession()
  // TEMPORARY: "Growth" until get_me returns the account's plan (decision 2026-11-28).
  // Some plan titles already end with "plan" – don't repeat it.
  const planName = plan?.title || 'Growth'
  const planLabel = /\bplan\b/i.test(planName) ? planName : t('topbar.plan', { name: planName })
  const items = [{ label: t('topbar.home'), to: HOME_ROUTE, ...home, icon: 'house' }, ...breadcrumb]

  return (
    <div className={`omni-topbar ${className}`}>
      <div className="omni-topbar__bar">
        <Breadcrumb items={items} label={t('topbar.breadcrumb')} />

        <div className="omni-topbar__tools" role="group" aria-label={t('topbar.tools')}>
          {showPlan && planLabel && (
            <span className="omni-topbar__plan">
              <Icon name="gem" size={13} />
              <bdi>{planLabel}</bdi>
            </span>
          )}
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
