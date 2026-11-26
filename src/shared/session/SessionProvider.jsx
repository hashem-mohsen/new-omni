// =============================================================
// <SessionProvider /> – the auth token + the session it loads
// (see sessionStore.js). Signed out = nothing is requested.
// =============================================================
import { useMemo, useSyncExternalStore } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { SessionContext } from './sessionStore'
import { getSession } from './session.api'
import { clearAuthToken, getAuthToken, setAuthToken, subscribeAuthToken } from './authToken'

function SessionProvider({ children }) {
  const token = useSyncExternalStore(subscribeAuthToken, getAuthToken)
  // A new token (sign-in / sign-out) loads the session again
  const { data, loading, error, reload } = useApiData(getSession, { token })

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      user: data?.user ?? null,
      workspace: data?.workspace ?? null,
      plan: data?.plan ?? null,
      loading: Boolean(token) && loading,
      error,
      reload,
      signIn: setAuthToken,
      signOut: clearAuthToken,
    }),
    [token, data, loading, error, reload],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export default SessionProvider
