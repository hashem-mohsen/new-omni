// =============================================================
// Admin session – the admin's own token + who is signed in
// -------------------------------------------------------------
// Kept apart from the workspace user's session (GAP-003): a browser can be
// signed in as a user and as an admin at the same time, and signing out
// of one never touches the other.
//   adminToken.get() / set(token) / clear() / subscribe(fn)
//   const { isAuthenticated, admin, loading, signIn, signOut } = useAdminSession()
//     admin = { uid, email, role } (null until loaded)
// <AdminSessionProvider> (AdminSessionProvider.jsx) wraps every /admin route.
// =============================================================
import { createContext, useContext } from 'react'
import { STORAGE_KEYS } from '@/config/app.config'
import { createTokenStore } from '@/shared/session/authToken'

export const adminToken = createTokenStore(STORAGE_KEYS.adminToken)

export const AdminSessionContext = createContext(null)

export function useAdminSession() {
  const value = useContext(AdminSessionContext)
  if (!value) throw new Error('useAdminSession must be used inside <AdminSessionProvider>')
  return value
}
