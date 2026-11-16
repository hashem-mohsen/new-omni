// =============================================================
// Sidebar footer: current user (avatar, name, role) + "…" menu button
// The "…" button has no action yet.
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import IconButton from '@/shared/components/IconButton/IconButton'

function SidebarUser({ user }) {
  const { t } = useTranslation()

  return (
    <div className="omni-sidebar__user">
      <Avatar name={user.name} />
      <span className="omni-sidebar__user-text">
        <span className="omni-sidebar__user-name">{user.name}</span>
        <span className="omni-sidebar__user-role">{t(`roles.${user.role}`)}</span>
      </span>
      <IconButton icon="more" label={t('sidebar.userMenu')} />
    </div>
  )
}

export default SidebarUser
