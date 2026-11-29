// =============================================================
// <CallsProvider /> – loads the calls data once and shares it (see callsStore.js)
// Flows and settings are kept locally after the first change, so the lists
// simply follow the loaded data until then (same pattern as useTasks).
// "Last edited by" is the signed-in user.
// =============================================================
import { useCallback, useMemo, useState } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { useSession } from '@/shared/session/sessionStore'
import { CallsContext } from './callsStore'
import * as callsApi from './calls.api'

const EMPTY = []

function CallsProvider({ children }) {
  const { user } = useSession()
  const { data, error, reload } = useApiData(callsApi.getCalls)
  const [localFlows, setLocalFlows] = useState(null)
  const [localSettings, setLocalSettings] = useState(null)

  const flows = localFlows ?? data?.flows ?? EMPTY
  const settings = localSettings ?? data?.settings ?? null
  const changeFlows = useCallback((update) => setLocalFlows((current) => update(current ?? data?.flows ?? EMPTY)), [data])

  // Insert or update (by id); returns the saved flow
  const saveFlow = useCallback(
    async (flow) => {
      const saved = await callsApi.saveFlow({ ...flow, editedAt: new Date().toISOString(), editedBy: user?.name ?? '' })
      changeFlows((list) => (list.some((item) => item.id === saved.id) ? list.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...list]))
      return saved
    },
    [changeFlows, user],
  )

  const deleteFlow = useCallback(
    async (id) => {
      await callsApi.deleteFlow(id)
      changeFlows((list) => list.filter((item) => item.id !== id))
    },
    [changeFlows],
  )

  const setFlowStatus = useCallback(
    (flow, status) => saveFlow({ ...flow, status }),
    [saveFlow],
  )

  const saveSettings = useCallback(
    async (values) => {
      const saved = await callsApi.saveSettings({ ...(settings ?? {}), ...values })
      setLocalSettings(saved)
      return saved
    },
    [settings],
  )

  const setDefaultFlow = useCallback((flowId) => saveSettings({ defaultFlowId: flowId }), [saveSettings])

  const value = useMemo(
    () => ({
      ready: Boolean(data),
      error,
      reload,
      logs: data?.logs ?? EMPTY,
      summary: data?.summary ?? null,
      numbers: data?.numbers ?? EMPTY,
      fields: data?.fields ?? EMPTY,
      flows,
      settings,
      saveFlow,
      deleteFlow,
      setFlowStatus,
      saveSettings,
      setDefaultFlow,
      requestActivation: callsApi.requestActivation,
    }),
    [data, error, reload, flows, settings, saveFlow, deleteFlow, setFlowStatus, saveSettings, setDefaultFlow],
  )

  return <CallsContext.Provider value={value}>{children}</CallsContext.Provider>
}

export default CallsProvider
