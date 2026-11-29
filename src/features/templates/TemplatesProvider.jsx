// =============================================================
// <TemplatesProvider /> – loads the templates once and shares them
// (see templatesStore.js). Same pattern as CallsProvider: the list follows
// the loaded data until the first local change.
// =============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { useSession } from '@/shared/session/sessionStore'
import { TemplatesContext } from './templatesStore'
import * as templatesApi from './templates.api'

const EMPTY = []
const HIGHLIGHT_MS = 4000

function TemplatesProvider({ children }) {
  const { user } = useSession()
  const { data, error, reload } = useApiData(templatesApi.getTemplates)
  const [local, setLocal] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const timer = useRef(null)

  const templates = local ?? data?.templates ?? EMPTY
  const change = useCallback((update) => setLocal((current) => update(current ?? data?.templates ?? EMPTY)), [data])

  const saveTemplate = useCallback(
    async (template) => {
      const now = new Date().toISOString()
      const submitting = template.status === 'pending'
      const saved = await templatesApi.saveTemplate({
        usedIn: { campaigns: 0, flows: 0 },
        ...template,
        updatedAt: now,
        ...(submitting ? { submittedAt: now, submittedBy: user?.name ?? '', rejection: null } : {}),
      })
      // Saved / resubmitted templates move to the top (Figma "Submitted for review")
      change((list) => [saved, ...list.filter((item) => item.id !== saved.id)])
      return saved
    },
    [change, user],
  )

  const deleteTemplate = useCallback(
    async (id) => {
      await templatesApi.deleteTemplate(id)
      change((list) => list.filter((item) => item.id !== id))
    },
    [change],
  )

  const highlight = useCallback((id) => {
    clearTimeout(timer.current)
    setHighlightId(id)
    timer.current = setTimeout(() => setHighlightId(null), HIGHLIGHT_MS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const value = useMemo(
    () => ({
      ready: Boolean(data),
      error,
      reload,
      templates,
      accounts: data?.accounts ?? EMPTY,
      saveTemplate,
      deleteTemplate,
      highlightId,
      highlight,
    }),
    [data, error, reload, templates, saveTemplate, deleteTemplate, highlightId, highlight],
  )

  return <TemplatesContext.Provider value={value}>{children}</TemplatesContext.Provider>
}

export default TemplatesProvider
