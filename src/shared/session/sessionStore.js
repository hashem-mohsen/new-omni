// =============================================================
// Session store – the signed-in user and their workspace
// -------------------------------------------------------------
//   const { user, workspace, plan, loading, error, reload } = useSession()
//   const { isAuthenticated, signIn, signOut } = useSession()
//     signIn(token) after login / signup, signOut() clears the token
// `user` / `workspace` / `plan` are null until loaded (or when loading failed).
// `plan` is also null without a subscription; plan.channels lists the
// channels it includes (e.g. ['whatsapp', 'telegram', 'instagram']).
// <SessionProvider> (SessionProvider.jsx) wraps the app in App.jsx.
// =============================================================
import { createContext, useContext } from 'react'

export const SessionContext = createContext(null)

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside <SessionProvider>')
  return value
}
