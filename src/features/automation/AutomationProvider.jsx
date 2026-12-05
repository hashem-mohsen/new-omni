// =============================================================
// <AutomationProvider /> – loads the automation data once and shares it
// (see automationStore.js). Lists are kept locally after the first change
// (same pattern as CallsProvider). "Last edited by" is the signed-in user.
// =============================================================
import { useCallback, useMemo, useState } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { useSession } from '@/shared/session/sessionStore'
import { AutomationContext } from './automationStore'
import * as automationApi from './automation.api'

const EMPTY = []

function AutomationProvider({ children }) {
  const { user } = useSession()
  const { data, error, reload } = useApiData(automationApi.getAutomation)
  const [local, setLocal] = useState({})

  const change = useCallback(
    (kind, update) => setLocal((current) => ({ ...current, [kind]: update(current[kind] ?? data?.[kind] ?? EMPTY) })),
    [data],
  )

  // Insert or update (by id); new items go to the top. Returns the saved item.
  const saveItem = useCallback(
    async (kind, item) => {
      const saved = await automationApi.saveItem(kind, { ...item, editedAt: new Date().toISOString(), editedBy: user?.name ?? '' })
      change(kind, (list) => (list.some((entry) => entry.id === saved.id) ? list.map((entry) => (entry.id === saved.id ? saved : entry)) : [saved, ...list]))
      return saved
    },
    [change, user],
  )

  const deleteItem = useCallback(
    async (kind, id) => {
      await automationApi.deleteItem(kind, id)
      change(kind, (list) => list.filter((entry) => entry.id !== id))
    },
    [change],
  )

  const value = useMemo(
    () => ({
      ready: Boolean(data),
      error,
      reload,
      flows: local.flows ?? data?.flows ?? EMPTY,
      chatbots: local.chatbots ?? data?.chatbots ?? EMPTY,
      rules: local.rules ?? data?.rules ?? EMPTY,
      templates: data?.templates ?? EMPTY,
      numbers: data?.numbers ?? EMPTY,
      igAccounts: data?.igAccounts ?? EMPTY,
      posts: data?.posts ?? EMPTY,
      sheetsAccounts: data?.sheetsAccounts ?? EMPTY,
      spreadsheets: data?.spreadsheets ?? EMPTY,
      fields: data?.fields ?? EMPTY,
      saveItem,
      deleteItem,
      generateDraft: automationApi.generateDraft,
    }),
    [data, error, reload, local, saveItem, deleteItem],
  )

  return <AutomationContext.Provider value={value}>{children}</AutomationContext.Provider>
}

export default AutomationProvider
