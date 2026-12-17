// =============================================================
// Sidebar header
//   expanded : [logo  title / subtitle  ⇅]  [toggle]
//              (Omni / workspace name – the admin panel: OMNI Admin / Platform control)
//   collapsed: [logo] only – the toggle moves to the footer (Sidebar.jsx)
// The workspace switcher is a button with no action yet.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import BrandLogo from '@/shared/components/BrandLogo/BrandLogo'

// Expand / collapse button – used here (expanded) and in the footer (collapsed)
export function SidebarToggle({ collapsed, onToggle }) {
  const { t } = useTranslation()

  return (
    <IconButton
      icon="sidebar-toggle"
      iconSize={collapsed ? 18 : 16}
      label={t(collapsed ? 'sidebar.expand' : 'sidebar.collapse')}
      onClick={onToggle}
      className="omni-sidebar__toggle"
    />
  )
}

function SidebarHeader({ collapsed, onToggle, title, subtitle }) {
  const { t } = useTranslation()

  if (collapsed) {
    return (
      <div className="omni-sidebar__header">
        <BrandLogo />
      </div>
    )
  }

  return (
    <div className="omni-sidebar__header">
      <button type="button" className="omni-sidebar__workspace" aria-label={t('sidebar.switchWorkspace')}>
        <BrandLogo size={26} />
        <span className="omni-sidebar__workspace-text">
          <span className="omni-sidebar__app-name">{title}</span>
          {/* Hidden while loading or when the workspace has no name yet */}
          {subtitle && <span className="omni-sidebar__workspace-name">{subtitle}</span>}
        </span>
        <Icon name="chevrons-up-down" size={14} />
      </button>
      <SidebarToggle collapsed={collapsed} onToggle={onToggle} />
    </div>
  )
}

export default SidebarHeader
