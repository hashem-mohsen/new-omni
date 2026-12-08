// =============================================================
// <TasksPage /> – Figma "Tasks"
//   <TopBar /> (Dashboard / Tasks + "Create task"), then one card:
//   toolbar: All · Open · Due today · Overdue · Completed (counts) | search · agent filter
//   table + footer ("Showing 1–7 of 64 tasks" / "0 results")
// States: loading / error (as on Contacts), first-time empty ("No tasks yet"),
// no search results (inside the table).
// Overlays: task details drawer (D-01) · Create / Edit task · Delete (confirm).
// Toasts: "Task created" (View task) · "Task completed" (Undo) · edit / delete.
// /tasks?task=<id> opens that task's drawer ("View task" from Contacts / Calls).
// Data: the list comes from the API – filtered, searched and paged on the
// server, 10 a page; every change reloads it. The drawer loads the task
// itself (with its activity). Agent filter: All · My tasks (when the signed-in
// user is an agent) · each agent – no "Unassigned" (GAP-TK04).
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import Avatar from '@/shared/components/Avatar/Avatar'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import { useApiData } from '@/shared/hooks/useApiData'
import Pagination from '@/shared/components/Pagination/Pagination'
import { useContactText } from '@/features/contacts/useContactText'
import { getContacts } from '@/features/contacts/contacts.api'
import TaskTable from './components/TaskTable'
import TaskFormModal from './components/TaskFormModal'
import TaskDrawer from './components/TaskDrawer'
import { TasksEmpty, TasksNoResults } from './components/TasksEmpty'
import { useTasksStore } from './tasksStore'
import { useTaskCreatedToast } from './useTaskCreatedToast'
import { TASKS_PAGE_SIZE, getTask, getTasks } from './tasks.api'
import { TABS } from './tasks.utils'
// Agent cell + compact empty states are styled there (shared look)
import '@/features/contacts/Contacts.scss'
import './Tasks.scss'

const DEFAULT_FILTERS = { tab: 'all', query: '', agent: 'all', page: 1 }
// Wait this long after the last keystroke before searching
const SEARCH_DELAY_MS = 300
// Contacts offered in the task dialog (the most recent ones)
const PICKER_SIZE = 50

// The task dialog's contact list – only asked for while the dialog is open
const getPickerContacts = async ({ open }, options) =>
  open ? (await getContacts({ tab: 'all', q: '', channel: '', page: 1, size: PICKER_SIZE }, options)).contacts : []

function TasksPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [q, setQ] = useState('') // filters.query after the search delay

  useEffect(() => {
    const timer = setTimeout(() => setQ(filters.query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.query])

  // agent: an agent uid ("My tasks" is the signed-in agent's uid) or '' for all
  const params = { tab: filters.tab, q, agent: filters.agent === 'all' ? '' : filters.agent, page: filters.page }
  const { data, error, reload } = useApiData(getTasks, params)

  // Any filter change goes back to page 1
  const changeFilters = (changes) => setFilters((current) => ({ ...current, page: 1, ...changes }))

  if (data) {
    return (
      <Tasks
        data={data}
        filters={filters}
        onFiltersChange={changeFilters}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
        onListChange={reload}
      />
    )
  }

  // Loading / error – no Figma state (same pattern as Contacts)
  return (
    <div className="omni-tasks">
      <TopBar breadcrumb={[{ label: t('tasks.title') }]} title={t('tasks.title')} subtitle={t('tasks.subtitle')} />
      <section className="omni-tasks__card" aria-busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'tasks'} title={t(error ? 'tasks.loadError' : 'tasks.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('tasks.retry')}
            </Button>
          )}
        </EmptyState>
      </section>
    </div>
  )
}

function Tasks({ data, filters, onFiltersChange, onPageChange, onListChange }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { number } = useFormat()
  const [params, setParams] = useSearchParams()
  const actions = useTasksStore()
  const { tasks, counts, agents, total } = data
  const store = { agents, counts }
  const text = useContactText([])
  const showCreated = useTaskCreatedToast(agents, text)
  const { tab, query, agent: agentFilter, page } = filters

  // { mode: 'create' | 'edit', id?, focusDate? }
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)
  // Task in the details drawer – also opened from Contacts via ?task=<id>
  const [viewingId, setViewingId] = useState(() => params.get('task'))
  const closeDrawer = () => {
    setViewingId(null)
    // Drop ?task so a refresh doesn't reopen it
    if (params.has('task')) {
      params.delete('task')
      setParams(params, { replace: true })
    }
  }
  const [deleting, setDeleting] = useState(null) // task
  const [removing, setRemoving] = useState(false)

  // The drawer loads the task itself (activity) – it may not be on this page
  const { data: viewed, reload: reloadViewed } = useApiData(getTask, { id: viewingId })
  const viewing = viewingId && viewed?.id === viewingId ? viewed : null
  const { data: pickerContacts } = useApiData(getPickerContacts, { open: Boolean(dialog) })

  const pageCount = Math.max(1, Math.ceil(total / TASKS_PAGE_SIZE))
  const from = (page - 1) * TASKS_PAGE_SIZE + 1
  const isEmpty = (counts.tabs.all ?? 0) === 0
  const searching = query.trim().length > 0
  const footer =
    searching || !tasks.length
      ? t('tasks.results', { count: searching ? total : tasks.length })
      : t('tasks.showing', { from: number(from), to: number(from + tasks.length - 1), total: number(total) })

  const editing = dialog?.mode === 'edit' ? (viewing?.id === dialog.id ? viewing : tasks.find((task) => task.id === dialog.id)) : null

  // Every change reloads the list (and the open drawer)
  const changed = () => {
    onListChange()
    if (viewingId) reloadViewed()
  }
  // A refusal from the API shows as a toast; `rethrow` keeps a dialog open
  const attempt = async (run, { rethrow = false } = {}) => {
    try {
      await run()
      return true
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      if (rethrow) throw failure
      return false
    }
  }

  const save = async (values) => {
    if (dialog.mode === 'create') {
      let created
      await attempt(async () => {
        created = await actions.addTask(values)
      }, { rethrow: true })
      closeDialog()
      changed()
      showCreated({ dueAt: values.dueAt, agentId: values.agentId }, () => setViewingId(created.id))
      return
    }
    await attempt(() => actions.updateTask(dialog.id, values), { rethrow: true })
    closeDialog()
    changed()
    toast(t('tasks.edit.saved'))
  }

  const toggleDone = async (task) => {
    const completed = !task.completed
    if (!(await attempt(() => actions.setTaskDone(task.id, completed)))) return
    changed()
    if (!completed) return
    toast(t('tasks.done.toastTitle'), {
      tone: 'dark',
      description: [task.title, task.agentName].filter(Boolean).join(' · '),
      action: {
        label: t('tasks.done.undo'),
        onClick: () => attempt(() => actions.setTaskDone(task.id, false)).then((ok) => ok && changed()),
      },
    })
  }

  const reassign = async (task, agentId) => {
    if (await attempt(() => actions.reassignTask(task.id, agentId))) changed()
  }

  const remove = async () => {
    setRemoving(true)
    const ok = await attempt(() => actions.removeTask(deleting.id))
    setRemoving(false)
    if (!ok) return
    if (viewingId === deleting.id) closeDrawer()
    toast(t('tasks.deleted'))
    setDeleting(null)
    onListChange()
  }

  const openCreate = () => setDialog({ mode: 'create' })
  const empty = searching ? (
    <TasksNoResults query={query} onClear={() => onFiltersChange({ query: '' })} onCreate={openCreate} />
  ) : (
    t('tasks.emptyFiltered')
  )

  return (
    <div className="omni-tasks">
      <TopBar
        breadcrumb={[{ label: t('tasks.title') }]}
        title={t('tasks.title')}
        subtitle={t('tasks.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={openCreate}>
            {t('tasks.create.submit')}
          </Button>
        }
      />

      <section className={`omni-tasks__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('tasks.title')}>
        {isEmpty ? (
          <TasksEmpty onCreate={openCreate} />
        ) : (
          <>
            <div className="omni-tasks__toolbar">
              <SegmentedTabs
                label={t('tasks.filterBy')}
                value={tab}
                onChange={(value) => onFiltersChange({ tab: value })}
                items={TABS.map((key) => ({ value: key, label: t(`tasks.tabs.${key}`), count: counts.tabs[key] ?? 0 }))}
              />
              <div className="omni-tasks__search">
                <SearchInput value={query} onChange={(value) => onFiltersChange({ query: value })} placeholder={t('tasks.search')} />
                <Select
                  label={t('tasks.agentFilter')}
                  value={agentFilter}
                  onChange={(value) => onFiltersChange({ agent: value })}
                  align="end"
                  menuSize="lg"
                  options={[
                    { value: 'all', label: t('tasks.allAgents'), divider: !data.me },
                    // Only when the signed-in user is an agent (the API's `me`)
                    ...(data.me?.uid ? [{ value: data.me.uid, label: t('tasks.assignedToMe'), divider: true }] : []),
                    ...agents.map((agent) => ({
                      value: agent.id,
                      label: agent.name,
                      prefix: <Avatar name={agent.name} size={22} />,
                      meta: number(counts.agents[agent.id] ?? 0),
                    })),
                  ]}
                />
              </div>
            </div>

            <TaskTable
              rows={tasks}
              store={store}
              text={text}
              empty={empty}
              onView={(task) => setViewingId(task.id)}
              onEdit={(task) => setDialog({ mode: 'edit', id: task.id })}
              onChangeDate={(task) => setDialog({ mode: 'edit', id: task.id, focusDate: true })}
              onToggleDone={toggleDone}
              onReassign={reassign}
              onDelete={setDeleting}
            />

            <Pagination
              className="omni-tasks__footer"
              page={page}
              pageCount={pageCount}
              onChange={onPageChange}
              label={t('tasks.pages')}
              summary={footer}
            />
          </>
        )}
      </section>

      {viewing && (
        <TaskDrawer
          task={viewing}
          store={store}
          text={text}
          onClose={closeDrawer}
          onEdit={(task) => setDialog({ mode: 'edit', id: task.id })}
          onToggleDone={toggleDone}
          onReassign={reassign}
          onChangeDate={(task) => setDialog({ mode: 'edit', id: task.id, focusDate: true })}
          onDelete={setDeleting}
        />
      )}

      {dialog && (dialog.mode === 'create' || editing) && (
        <TaskFormModal
          key={`${dialog.mode}-${dialog.id ?? 'new'}`}
          mode={dialog.mode}
          task={editing}
          store={{ contacts: pickerContacts ?? [], agents }}
          focusDate={dialog.focusDate}
          onClose={closeDialog}
          onSave={save}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={t('tasks.delete.title')}
          description={t('tasks.delete.description', { title: deleting.title })}
          confirmLabel={t('tasks.actions.delete')}
          loading={removing}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default TasksPage
