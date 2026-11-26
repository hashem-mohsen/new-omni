// =============================================================
// Route guards (used as layout routes in App.jsx)
//   <Route element={<RequireAuth />}>  app screens – signed out → email screen
//   <Route element={<GuestOnly />}>    auth screens – signed in → dashboard
// Signing in just stores the token: <GuestOnly> then redirects by itself.
// =============================================================
import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '@/shared/session/sessionStore'
import { AUTH_ROUTES, HOME_ROUTE } from './auth.routes'

export function RequireAuth() {
  const { isAuthenticated } = useSession()
  return isAuthenticated ? <Outlet /> : <Navigate to={AUTH_ROUTES.entry} replace />
}

export function GuestOnly() {
  const { isAuthenticated } = useSession()
  return isAuthenticated ? <Navigate to={HOME_ROUTE} replace /> : <Outlet />
}
