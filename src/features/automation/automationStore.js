// =============================================================
// Automation store – shared by the lists, the editors and the template library
// -------------------------------------------------------------
//   const automation = useAutomation()
//   automation.flows / chatbots / rules / templates / numbers / …
//   await automation.saveItem('flows', flow)     insert or update (by id)
//   await automation.deleteItem('rules', id)
// <AutomationProvider> (AutomationProvider.jsx) wraps the app routes, so a
// flow saved in the editor is in the list when you come back.
// =============================================================
import { createContext, useContext } from 'react'

export const AutomationContext = createContext(null)

export function useAutomation() {
  const value = useContext(AutomationContext)
  if (!value) throw new Error('useAutomation must be used inside <AutomationProvider>')
  return value
}
