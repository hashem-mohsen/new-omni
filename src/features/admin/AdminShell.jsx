// =============================================================
// <AdminShell /> – frame of the admin pages: the shared <AppLayout /> with
// the shared <Sidebar /> filled with the admin menu (Figma "OMNI Admin").
//   header  OMNI Admin / Platform control
//   footer  the admin (get_admin has no name → email, GAP-011) · Log out only
// Log out clears the admin token only (GAP-012) and opens /admin/login.
// =============================================================
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { Outlet, useNavigate } from 'react-router-dom'
import AppLayout from '@/layout/AppLayout'
import Sidebar from '@/layout/Sidebar/Sidebar'
import { useAdminSession } from './adminSession'
import { ADMIN_MENU } from './adminMenu'
import { ADMIN_ROUTES } from './admin.routes'
import './Admin.scss'

// No badge counts in the admin menu
const noCounts = async () => null

function AdminShell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { admin, signOut } = useAdminSession()

  const logOut = () => {
    flushSync(signOut)
    navigate(ADMIN_ROUTES.login, { replace: true })
  }

  const user = {
    name: admin?.email ?? t('admin.account.fallbackName'),
    email: admin?.email,
    role: admin?.role ?? null, // "admin" → roles.admin ("Super admin")
  }

  return (
    <AppLayout
      sidebar={
        <Sidebar
          className="omni-sidebar--admin"
          menu={ADMIN_MENU}
          brand={{ title: t('admin.brand.title'), subtitle: t('admin.brand.subtitle') }}
          searchLabel={t('admin.search')}
          getCounts={noCounts}
          account={{ user, links: false, logout: { text: t('admin.logout.text'), onConfirm: logOut } }}
        />
      }
    >
      <Outlet />
    </AppLayout>
  )
}

export default AdminShell
