// =============================================================
// Tasks store – shared by the Tasks page and Contacts
// -------------------------------------------------------------
//   const store = useTasksStore()
//   store.ready / store.error / store.reload      loading state (getTasks)
//   store.tasks, store.counts, store.agents, store.contacts
//   store.addTask / updateTask / removeTask / removeTasksForContact
// <TasksProvider> (TasksProvider.jsx) wraps the app routes, so a task created
// from a contact is on the Tasks page, and the contact drawer lists the same
// tasks (decision 2026-11-28, replaces T-12 "separate stores").
// =============================================================
import { createContext, useContext } from 'react'

export const TasksContext = createContext(null)

export function useTasksStore() {
  const value = useContext(TasksContext)
  if (!value) throw new Error('useTasksStore must be used inside <TasksProvider>')
  return value
}
