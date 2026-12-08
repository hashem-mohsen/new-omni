// =============================================================
// <TasksProvider /> – the task actions, shared by Tasks, Contacts and Calls
// (see tasksStore.js). The list itself is loaded by the Tasks page from the
// API (page by page), so the provider holds no tasks (decision GAP-TK01).
// =============================================================
import { TasksContext } from './tasksStore'
import { createTask, deleteTask, reassignTask, setTaskDone, updateTask } from './tasks.api'

// The same functions for every consumer – a constant value never re-renders them
const ACTIONS = {
  addTask: createTask,
  updateTask,
  reassignTask,
  setTaskDone,
  removeTask: deleteTask,
}

function TasksProvider({ children }) {
  return <TasksContext.Provider value={ACTIONS}>{children}</TasksContext.Provider>
}

export default TasksProvider
