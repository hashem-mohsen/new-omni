// =============================================================
// Message templates store – shared by the list and the editor
// -------------------------------------------------------------
//   const store = useTemplatesStore()
//   store.ready / error / reload       loading state (getTemplates)
//   store.templates, accounts
//   store.saveTemplate(template)       insert or update → the saved template
//   store.deleteTemplate(id)
//   store.highlightId / highlight(id)  the row that was just submitted (S-07)
// <TemplatesProvider> wraps the app routes, so a template submitted in the
// editor is at the top of the list.
// =============================================================
import { createContext, useContext } from 'react'

export const TemplatesContext = createContext(null)

export function useTemplatesStore() {
  const value = useContext(TemplatesContext)
  if (!value) throw new Error('useTemplatesStore must be used inside <TemplatesProvider>')
  return value
}
