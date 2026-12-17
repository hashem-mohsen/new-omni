// =============================================================
// <AdminSessionProvider /> – layout route around every /admin page:
// the admin token + the profile it loads (get_admin). See adminSession.js.
// =============================================================
import { useMemo, useSyncExternalStore } from 'react'
import { Outlet } from 'react-router-dom'
import { useApiData } from '@/shared/hooks/useApiData'
import { AdminSessionContext, adminToken } from './adminSession'
import { getAdmin } from './admin.api'

function AdminSessionProvider() {
  const token = useSyncExternalStore(adminToken.subscribe, adminToken.get)
  // A new token (sign-in / sign-out) loads the profile again
  const { data, loading } = useApiData(getAdmin, { token })

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      admin: data,
      loading: Boolean(token) && loading,
      signIn: adminToken.set,
      signOut: adminToken.clear,
    }),
    [token, data, loading],
  )

  return (
    <AdminSessionContext.Provider value={value}>
      <Outlet />
    </AdminSessionContext.Provider>
  )
}

export default AdminSessionProvider
