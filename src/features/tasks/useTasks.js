// =============================================================
// useTasks – the task list + actions (used by <TasksProvider />)
// -------------------------------------------------------------
// `initial` = what getTasks() loaded (null while loading); `actor` = name of
// the signed-in user (written as "created by" and on activity entries).
// Local changes are kept separately until the first one, so the list simply
// follows `initial` once it arrives.
// Tab and agent counts come from the API `summary` and follow local changes
// (same rule as Contacts, decision T-05):
//   count = summary value − matches in the loaded page + matches now
// Every change adds activity entries for what changed (decision D-03):
//   agent → assigned / unassigned · due date → due · completed → completed / reopened
// Every action calls the API first and updates the list on success.
// =============================================================
import { useCallback, useMemo, useState } from 'react'
import * as tasksApi from './tasks.api'
import { TABS, matchesTab } from './tasks.utils'

const countBy = (list, test) => list.filter(test).length
const SUMMARY_KEY = { all: 'total', open: 'open', dueToday: 'dueToday', overdue: 'overdue', completed: 'completed' }
const EMPTY = []

// Activity entries for the fields that differ between `before` and `after`
function changesToActivity(before, after, by) {
  const at = new Date().toISOString()
  const entry = (type, extra) => ({ id: crypto.randomUUID(), type, at, by, ...extra })
  const list = []
  if ('agentId' in after && after.agentId !== before.agentId) {
    list.push(after.agentId ? entry('assigned', { agentId: after.agentId }) : entry('unassigned'))
  }
  if ('dueAt' in after && after.dueAt !== before.dueAt) list.push(entry('due', { dueAt: after.dueAt }))
  if ('completed' in after && after.completed !== before.completed) list.push(entry(after.completed ? 'completed' : 'reopened'))
  return list
}

export function useTasks(initial, actor = '') {
  const loaded = initial?.tasks ?? EMPTY
  const [local, setLocal] = useState(null)
  const tasks = local ?? loaded
  // Apply a change to the current list (the loaded one until the first change)
  const change = useCallback((update) => setLocal((current) => update(current ?? loaded)), [loaded])

  const counts = useMemo(() => {
    if (!initial) return { tabs: {}, agents: {} }
    const { summary } = initial
    const adjust = (total, test) => total - countBy(loaded, test) + countBy(tasks, test)
    const tabs = Object.fromEntries(TABS.map((tab) => [tab, adjust(summary[SUMMARY_KEY[tab]], (task) => matchesTab(task, tab))]))
    const byAgent = Object.fromEntries(
      Object.entries(summary.agents).map(([id, total]) => [
        id,
        adjust(total, (task) => (id === 'none' ? !task.agentId : task.agentId === id)),
      ]),
    )
    return { tabs, agents: byAgent }
  }, [tasks, loaded, initial])

  const addTask = useCallback(
    async (values) => {
      const now = new Date().toISOString()
      const created = await tasksApi.createTask({
        ...values,
        createdAt: now,
        createdBy: actor,
        activity: [
          { id: crypto.randomUUID(), type: 'created', at: now, by: actor, source: values.source },
          ...changesToActivity({ agentId: null, dueAt: null }, values, actor),
        ],
      })
      change((list) => [created, ...list])
      return created
    },
    [actor, change],
  )

  const updateTask = useCallback(
    async (id, values) => {
      await tasksApi.updateTask(id, values)
      change((list) =>
        list.map((task) =>
          task.id === id
            ? { ...task, ...values, activity: [...(task.activity ?? []), ...changesToActivity(task, values, actor)] }
            : task,
        ),
      )
    },
    [actor, change],
  )

  const removeTask = useCallback(
    async (id) => {
      await tasksApi.deleteTask(id)
      change((list) => list.filter((task) => task.id !== id))
    },
    [change],
  )

  // A deleted contact takes its tasks with it ("…with its labels, notes and tasks")
  const removeTasksForContact = useCallback(
    (contactId) => change((list) => list.filter((task) => task.contactId !== contactId)),
    [change],
  )

  return useMemo(
    () => ({
      tasks,
      counts,
      contacts: initial?.contacts ?? EMPTY,
      agents: initial?.agents ?? EMPTY,
      channelAccounts: initial?.channelAccounts ?? EMPTY,
      addTask,
      updateTask,
      removeTask,
      removeTasksForContact,
    }),
    [tasks, counts, initial, addTask, updateTask, removeTask, removeTasksForContact],
  )
}
