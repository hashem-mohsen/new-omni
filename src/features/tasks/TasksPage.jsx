// =============================================================
// <TasksPage /> – Figma "Tasks"
//   <TopBar /> (Dashboard / Tasks + "Create task"), then one card:
//   toolbar: All · Open · Due today · Overdue · Completed (counts) | search · agent filter
//   table + footer ("Showing 1–7 of 64 tasks" / "0 results")
// States: loading / error (as on Contacts), first-time empty ("No tasks yet"),
// no search results (inside the table).
// Overlays: task details drawer (D-01) · Create / Edit task · Delete (confirm).
// Toasts: "Task created" (View task) · "Task completed" (Undo) · edit / delete.
// /tasks?task=<id> opens that task's drawer ("View task" from Contacts).
// Tasks live in the shared store (<TasksProvider />, tasksStore.js) so Contacts
// sees the same list. Data is mock for now (tasks.api.js).
// =============================================================
import { useState } from 'react'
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
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { useSession } from '@/shared/session/sessionStore'
import { useContactText } from '@/features/contacts/useContactText'
import { findById, fullName } from '@/features/contacts/contacts.utils'
import TaskTable from './components/TaskTable'
import TaskFormModal from './components/TaskFormModal'
import TaskDrawer from './components/TaskDrawer'
import { TasksEmpty, TasksNoResults } from './components/TasksEmpty'
import { useTasksStore } from './tasksStore'
import { useTaskCreatedToast } from './useTaskCreatedToast'
import { TABS, matchesAgent, matchesQuery, matchesTab } from './tasks.utils'
// Agent cell + compact empty states are styled there (shared look)
import '@/features/contacts/Contacts.scss'
import './Tasks.scss'

function TasksPage() {
  const { t } = useTranslation()
  const store = useTasksStore()

  if (store.ready) return <Tasks store={store} />
  const { error, reload } = store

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

function Tasks({ store }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { number } = useFormat()
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const { tasks, counts, contacts, agents } = store
  const text = useContactText(store.channelAccounts)
  const showCreated = useTaskCreatedToast(agents, text)

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [agentFilter, setAgentFilter] = useState('all')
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

  // "Assigned to me" – the agent with the signed-in user's name (decision T-06)
  const myAgentId = agents.find((agent) => agent.name === user?.name)?.id ?? null
  const contactName = (task) => {
    const contact = findById(contacts, task.contactId)
    return contact ? fullName(contact) : ''
  }

  const rows = tasks.filter(
    (task) => matchesTab(task, tab) && matchesAgent(task, agentFilter, myAgentId) && matchesQuery(task, contactName(task), query),
  )

  // 10 per page (decision P-02); back to page 1 when the filters change
  const pager = usePagination(rows, 10, [tab, query, agentFilter])

  // TEMPORARY: /tasks?demo=empty previews the first-time state
  const isEmpty = tasks.length === 0 || params.get('demo') === 'empty'
  const searching = query.trim().length > 0
  const total = agentFilter === 'all' ? counts.tabs[tab] : rows.length
  const footer =
    searching || !rows.length
      ? t('tasks.results', { count: rows.length })
      : t('tasks.showing', { from: pager.from, to: pager.to, total: number(total) })

  const editing = dialog?.id ? findById(tasks, dialog.id) : null
  const viewing = findById(tasks, viewingId)

  const save = async (values) => {
    if (dialog.mode === 'create') {
      const created = await store.addTask(values)
      closeDialog()
      showCreated(created, () => setViewingId(created.id))
      return
    }
    await store.updateTask(dialog.id, values)
    closeDialog()
    toast(t('tasks.edit.saved'))
  }

  const toggleDone = async (task) => {
    const completed = !task.completed
    await store.updateTask(task.id, { completed })
    if (!completed) return
    const agent = findById(agents, task.agentId)
    toast(t('tasks.done.toastTitle'), {
      tone: 'dark',
      description: [task.title, agent?.name].filter(Boolean).join(' · '),
      action: { label: t('tasks.done.undo'), onClick: () => store.updateTask(task.id, { completed: false }) },
    })
  }

  const remove = async () => {
    setRemoving(true)
    try {
      await store.removeTask(deleting.id)
      if (viewingId === deleting.id) setViewingId(null)
      toast(t('tasks.deleted'))
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  const openCreate = () => setDialog({ mode: 'create' })
  const empty = searching ? <TasksNoResults query={query} onClear={() => setQuery('')} onCreate={openCreate} /> : t('tasks.emptyFiltered')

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
                onChange={setTab}
                items={TABS.map((key) => ({ value: key, label: t(`tasks.tabs.${key}`), count: counts.tabs[key] }))}
              />
              <div className="omni-tasks__search">
                <SearchInput value={query} onChange={setQuery} placeholder={t('tasks.search')} />
                <Select
                  label={t('tasks.agentFilter')}
                  value={agentFilter}
                  onChange={setAgentFilter}
                  align="end"
                  menuSize="lg"
                  options={[
                    { value: 'all', label: t('tasks.allAgents') },
                    { value: 'me', label: t('tasks.assignedToMe') },
                    { value: 'none', label: t('tasks.unassigned'), meta: number(counts.agents.none ?? 0), divider: true },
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
              rows={pager.rows}
              store={store}
              text={text}
              empty={empty}
              onView={(task) => setViewingId(task.id)}
              onEdit={(task) => setDialog({ mode: 'edit', id: task.id })}
              onChangeDate={(task) => setDialog({ mode: 'edit', id: task.id, focusDate: true })}
              onToggleDone={toggleDone}
              onReassign={(task, agentId) => store.updateTask(task.id, { agentId })}
              onDelete={setDeleting}
            />

            <Pagination
              className="omni-tasks__footer"
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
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
          onReassign={(task, agentId) => store.updateTask(task.id, { agentId })}
          onChangeDate={(task) => setDialog({ mode: 'edit', id: task.id, focusDate: true })}
          onDelete={setDeleting}
        />
      )}

      {dialog && (dialog.mode === 'create' || editing) && (
        <TaskFormModal
          key={`${dialog.mode}-${dialog.id ?? 'new'}`}
          mode={dialog.mode}
          task={editing}
          store={store}
          text={text}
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
