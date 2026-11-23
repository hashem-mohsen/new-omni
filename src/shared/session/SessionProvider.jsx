// =============================================================
// <SessionProvider /> – loads the session once (see sessionStore.js)
// =============================================================
import { useMemo } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { SessionContext } from './sessionStore'
import { getSession } from './session.api'

function SessionProvider({ children }) {
  const { data, loading, error, reload } = useApiData(getSession)

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      workspace: data?.workspace ?? null,
      plan: data?.plan ?? null,
      loading,
      error,
      reload,
    }),
    [data, loading, error, reload],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export default SessionProvider
