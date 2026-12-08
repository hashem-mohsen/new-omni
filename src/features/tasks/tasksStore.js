// =============================================================
// Tasks store – the task actions, shared by the Tasks page, Contacts and Calls
// -------------------------------------------------------------
//   const tasks = useTasksStore()
//   tasks.addTask(values) → { id, agentName } · tasks.updateTask(id, values)
//   tasks.reassignTask(id, agentId) · tasks.setTaskDone(id, done) · tasks.removeTask(id)
// <TasksProvider> (TasksProvider.jsx) wraps the app routes. The list is not
// here – the Tasks page loads it from the API page by page (GAP-TK01).
// =============================================================
import { createContext, useContext } from 'react'

export const TasksContext = createContext(null)

export function useTasksStore() {
  const value = useContext(TasksContext)
  if (!value) throw new Error('useTasksStore must be used inside <TasksProvider>')
  return value
}
