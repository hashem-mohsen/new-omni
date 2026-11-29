// =============================================================
// <TasksProvider /> – loads the tasks once and shares them (see tasksStore.js)
// Activity entries are written with the signed-in user's name.
// =============================================================
import { useMemo } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { useSession } from '@/shared/session/sessionStore'
import { TasksContext } from './tasksStore'
import { useTasks } from './useTasks'
import { getTasks } from './tasks.api'

function TasksProvider({ children }) {
  const { user } = useSession()
  const { data, error, reload } = useApiData(getTasks)
  const store = useTasks(data, user?.name ?? '')

  const value = useMemo(() => ({ ...store, ready: Boolean(data), error, reload }), [store, data, error, reload])

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export default TasksProvider
