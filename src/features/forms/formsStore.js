// =============================================================
// WhatsApp forms store – shared by the list, the builder and Submissions
// -------------------------------------------------------------
//   const store = useFormsStore()
//   store.ready / error / reload       loading state (getForms)
//   store.forms, submissions, accounts
//   store.saveForm(form) / deleteForm(id)
//   store.sync               { formId, name, accountId, step, open } while a sync runs, else null
//   store.startSync(form)    opens "Syncing with Meta" and runs the steps
//   store.closeSync()        hides the dialog – the sync keeps going (W-08)
//   store.highlightId        the row that was just synced (S-07)
// =============================================================
import { createContext, useContext } from 'react'

export const FormsContext = createContext(null)

export function useFormsStore() {
  const value = useContext(FormsContext)
  if (!value) throw new Error('useFormsStore must be used inside <FormsProvider>')
  return value
}
