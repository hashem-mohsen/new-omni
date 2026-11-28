// =============================================================
// Sidebar footer: current user (avatar, name, role) + "…" account menu
//   L1 menu: user header · My profile · Settings · Log out
//   L2 "Log out" asks for confirmation (LogoutModal)
// Collapsed: the avatar itself is the menu button (same menu, opens to the side).
// My profile and Settings have no page yet – they only close the menu (GAP-021/023).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Menu from '@/shared/components/Menu/Menu'
import LogoutModal from './LogoutModal'

function SidebarUser({ user, workspace, collapsed = false }) {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)

  const items = [
    { id: 'profile', label: t('sidebar.account.profile'), icon: 'user-round' },
    { id: 'settings', label: t('sidebar.account.settings'), icon: 'settings' },
    { id: 'logout', label: t('sidebar.account.logout'), icon: 'log-out', danger: true, onSelect: () => setConfirming(true) },
  ]

  return (
    <div className={`omni-sidebar__user ${collapsed ? 'is-collapsed' : ''}`}>
      {!collapsed && (
        <>
          <Avatar name={user.name} />
          <span className="omni-sidebar__user-text">
            <span className="omni-sidebar__user-name">{user.name}</span>
            <span className="omni-sidebar__user-role">{t(`roles.${user.role}`)}</span>
          </span>
        </>
      )}
      <Menu
        label={t('sidebar.userMenu')}
        items={items}
        placement="top"
        className="omni-sidebar__account"
        trigger={collapsed ? <Avatar name={user.name} /> : undefined}
        header={
          <div className="omni-sidebar__account-user">
            <Avatar name={user.name} />
            <span className="omni-sidebar__user-text">
              <span className="omni-sidebar__user-name">{user.name}</span>
              {user.email && <span className="omni-sidebar__account-email">{user.email}</span>}
            </span>
          </div>
        }
      />
      {confirming && <LogoutModal workspace={workspace} onClose={() => setConfirming(false)} />}
    </div>
  )
}

export default SidebarUser
