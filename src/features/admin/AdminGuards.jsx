// =============================================================
// Admin route guards (layout routes in App.jsx, inside <AdminSessionProvider>)
//   <RequireAdmin />    admin pages  – signed out → /admin/login
//   <AdminGuestOnly />  admin login  – signed in  → /admin/overview
// Signing in only stores the token: <AdminGuestOnly> then redirects.
// =============================================================
import { Navigate, Outlet } from 'react-router-dom'
import { useAdminSession } from './adminSession'
import { ADMIN_ROUTES } from './admin.routes'

export function RequireAdmin() {
  const { isAuthenticated } = useAdminSession()
  return isAuthenticated ? <Outlet /> : <Navigate to={ADMIN_ROUTES.login} replace />
}

export function AdminGuestOnly() {
  const { isAuthenticated } = useAdminSession()
  return isAuthenticated ? <Navigate to={ADMIN_ROUTES.overview} replace /> : <Outlet />
}
