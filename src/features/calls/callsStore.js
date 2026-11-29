// =============================================================
// Calls store – shared by Call logs, Call flows (+ editor) and Call settings
// -------------------------------------------------------------
//   const calls = useCallsStore()
//   calls.ready / error / reload        loading state (getCalls)
//   calls.logs, summary, flows, settings, numbers, fields
//   calls.saveFlow / deleteFlow / setFlowStatus / setDefaultFlow
//   calls.saveSettings / requestActivation
// <CallsProvider> (CallsProvider.jsx) wraps the app routes, so a flow saved in
// the editor is in the list, and "Set as default flow" shows in Call settings
// (decision C-02).
// =============================================================
import { createContext, useContext } from 'react'

export const CallsContext = createContext(null)

export function useCallsStore() {
  const value = useContext(CallsContext)
  if (!value) throw new Error('useCallsStore must be used inside <CallsProvider>')
  return value
}
