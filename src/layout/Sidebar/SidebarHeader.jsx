// =============================================================
// Sidebar header
//   expanded : [logo  Omni / workspace  ⇅]  [toggle]
//   collapsed: [toggle] then [logo] stacked
// The workspace switcher is a button with no action yet.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import BrandLogo from '@/shared/components/BrandLogo/BrandLogo'

function SidebarHeader({ collapsed, onToggle, workspace }) {
  const { t } = useTranslation()

  const toggleButton = (
    <IconButton
      icon="sidebar-toggle"
      iconSize={collapsed ? 18 : 16}
      label={t(collapsed ? 'sidebar.expand' : 'sidebar.collapse')}
      onClick={onToggle}
      className="omni-sidebar__toggle"
    />
  )

  if (collapsed) {
    return (
      <div className="omni-sidebar__header">
        {toggleButton}
        <BrandLogo />
      </div>
    )
  }

  return (
    <div className="omni-sidebar__header">
      <button type="button" className="omni-sidebar__workspace" aria-label={t('sidebar.switchWorkspace')}>
        <BrandLogo size={26} />
        <span className="omni-sidebar__workspace-text">
          <span className="omni-sidebar__app-name">{t('app.name')}</span>
          {/* Hidden while loading or when the workspace has no name yet */}
          {workspace?.name && <span className="omni-sidebar__workspace-name">{workspace.name}</span>}
        </span>
        <Icon name="chevrons-up-down" size={14} />
      </button>
      {toggleButton}
    </div>
  )
}

export default SidebarHeader
