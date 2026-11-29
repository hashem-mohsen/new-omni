// =============================================================
// <ContactsPage /> – Figma "Contacts"
//   <TopBar /> (Dashboard / Contacts + "Add contact"), then one card:
//   toolbar: All · VIP · Needs follow-up · Unassigned (counts) | search · channel filter
//   table + footer ("Showing 1–7 of 1,248 contacts" / "0 results")
// States: loading / error (as on Agents), first-time empty ("No contacts yet"),
// no search results (inside the table).
// Overlays: Add contact · Edit contact · Delete (confirm) · Contact details drawer ·
// Create task (the Tasks dialog, saved to the shared tasks store).
// /contacts?contact=<id> opens that contact's details (from Tasks – decision D-04).
// Data is mock for now (contacts.api.js – decision GAP-27).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { useFormat } from '@/shared/hooks/useFormat'
import { useSession } from '@/shared/session/sessionStore'
import TaskFormModal from '@/features/tasks/components/TaskFormModal'
import { useTasksStore } from '@/features/tasks/tasksStore'
import { useTaskCreatedToast } from '@/features/tasks/useTaskCreatedToast'
import '@/features/tasks/Tasks.scss'
import ContactTable from './components/ContactTable'
import AddContactModal from './components/AddContactModal'
import EditContactModal from './components/EditContactModal'
import ContactDrawer from './components/ContactDrawer'
import { ContactsEmpty, ContactsNoResults } from './components/ContactsEmpty'
import { useContacts } from './useContacts'
import { useContactText } from './useContactText'
import { getContacts } from './contacts.api'
import { PLATFORMS } from './contacts.mock'
import { TABS, findById, fullName, matchesQuery, matchesTab } from './contacts.utils'
import './Contacts.scss'

function ContactsPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getContacts)

  if (data) return <Contacts initial={data} />

  // Loading / error – no Figma state (same pattern as Agents)
  return (
    <div className="omni-contacts">
      <TopBar breadcrumb={[{ label: t('contacts.title') }]} title={t('contacts.title')} subtitle={t('contacts.subtitle')} />
      <section className="omni-contacts__card" aria-busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'users'} title={t(error ? 'contacts.loadError' : 'contacts.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('contacts.retry')}
            </Button>
          )}
        </EmptyState>
      </section>
    </div>
  )
}

function Contacts({ initial }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { number } = useFormat()
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const store = useContacts(initial)
  const { contacts, counts } = store
  const text = useContactText(store.channelAccounts)
  const navigate = useNavigate()
  const tasksStore = useTasksStore()
  const showTaskCreated = useTaskCreatedToast(tasksStore.agents, text)

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [channel, setChannel] = useState('all')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null) // contact
  const [taskFor, setTaskFor] = useState(null) // contact id – Create task dialog
  const [removing, setRemoving] = useState(false)
  // Opened from another page via ?contact=<id> (e.g. a task's "View contact")
  const [viewingId, setViewingId] = useState(() => params.get('contact'))

  const editing = findById(contacts, editingId)
  const viewing = findById(contacts, viewingId)

  const rows = contacts.filter(
    (contact) =>
      matchesTab(contact, tab) && (channel === 'all' || store.platformOf(contact) === channel) && matchesQuery(contact, query),
  )

  // 10 per page (decision P-02); back to page 1 when the filters change
  const pager = usePagination(rows, 10, [tab, query, channel])

  // TEMPORARY: /contacts?demo=empty previews the first-time state
  const isEmpty = contacts.length === 0 || params.get('demo') === 'empty'
  const searching = query.trim().length > 0

  // Total behind the current filters (the list is one page of the workspace)
  const total =
    channel === 'all' ? counts.tabs[tab] : tab === 'all' ? counts.platforms[channel] : rows.length
  const footer = searching
    ? t('contacts.results', { count: rows.length })
    : rows.length
      ? t('contacts.showing', { from: pager.from, to: pager.to, total: number(total) })
      : t('contacts.results', { count: 0 })

  // A contact named in another dialog (duplicate number, toast) → open its details
  const view = (contact) => {
    setAdding(false)
    setEditingId(null)
    setViewingId(contact.id)
  }

  const add = async ({ note, ...values }) => {
    const created = await store.addContact({
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      notes: note.trim()
        ? [{ id: crypto.randomUUID(), text: note.trim(), author: user?.name ?? '', at: new Date().toISOString(), internal: true }]
        : [],
    })
    setAdding(false)
    const agent = findById(store.agents, created.agentId)
    toast(t('contacts.add.toastTitle'), {
      tone: 'dark',
      description: agent
        ? t('contacts.add.toastAssigned', { name: fullName(created), agent: agent.name })
        : t('contacts.add.toastAdded', { name: fullName(created) }),
      action: { label: t('contacts.actions.view'), onClick: () => setViewingId(created.id) },
    })
  }

  const save = async (values) => {
    await store.updateContact(editingId, { ...values, phone: values.phone || null })
    setEditingId(null)
    toast(t('contacts.edit.saved'))
  }

  const createTask = async (values) => {
    const created = await tasksStore.addTask(values)
    setTaskFor(null)
    // "View task" opens it on the Tasks page
    showTaskCreated(created, () => navigate(`/tasks?task=${created.id}`))
  }

  const remove = async () => {
    setRemoving(true)
    try {
      await store.removeContact(deleting.id)
      tasksStore.removeTasksForContact(deleting.id)
      if (viewingId === deleting.id) setViewingId(null)
      toast(t('contacts.deleted', { name: fullName(deleting) }))
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  const empty = searching ? (
    <ContactsNoResults query={query} onClear={() => setQuery('')} onAdd={() => setAdding(true)} />
  ) : (
    t('contacts.emptyFiltered')
  )

  return (
    <div className="omni-contacts">
      <TopBar
        breadcrumb={[{ label: t('contacts.title') }]}
        title={t('contacts.title')}
        subtitle={t('contacts.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setAdding(true)}>
            {t('contacts.add.submit')}
          </Button>
        }
      />

      <section className={`omni-contacts__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('contacts.title')}>
        {isEmpty ? (
          <ContactsEmpty onAdd={() => setAdding(true)} />
        ) : (
          <>
            <div className="omni-contacts__toolbar">
              <SegmentedTabs
                label={t('contacts.filterBy')}
                value={tab}
                onChange={setTab}
                items={TABS.map((key) => ({ value: key, label: t(`contacts.tabs.${key}`), count: counts.tabs[key] }))}
              />
              <div className="omni-contacts__search">
                <SearchInput value={query} onChange={setQuery} placeholder={t('contacts.search')} />
                <Select
                  label={t('contacts.channelFilter')}
                  value={channel}
                  onChange={setChannel}
                  align="end"
                  menuSize="lg"
                  options={[
                    { value: 'all', label: t('contacts.allChannels'), divider: true },
                    ...PLATFORMS.map((platform) => ({
                      value: platform,
                      label: t(`contacts.platforms.${platform}`),
                      meta: number(counts.platforms[platform] ?? 0),
                    })),
                  ]}
                />
              </div>
            </div>

            <ContactTable
              rows={pager.rows}
              store={store}
              text={text}
              empty={empty}
              onView={view}
              onEdit={(contact) => setEditingId(contact.id)}
              onDelete={setDeleting}
              onCreateTask={(contact) => setTaskFor(contact.id)}
            />

            <Pagination
              className="omni-contacts__footer"
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
              label={t('contacts.pages')}
              summary={footer}
            />
          </>
        )}
      </section>

      {viewing && (
        <ContactDrawer
          contact={viewing}
          store={store}
          text={text}
          onClose={() => {
            setViewingId(null)
            // Drop ?contact so a refresh doesn't reopen it
            if (params.has('contact')) {
              params.delete('contact')
              setParams(params, { replace: true })
            }
          }}
          onEdit={(contact) => setEditingId(contact.id)}
          onAddNote={store.addNote}
          onCreateTask={(contact) => setTaskFor(contact.id)}
        />
      )}

      {/* Create task – this page's contacts (incl. newly added), the shared task store */}
      {taskFor && (
        <TaskFormModal
          mode="create"
          contactId={taskFor}
          store={{ contacts, agents: tasksStore.agents }}
          text={text}
          onClose={() => setTaskFor(null)}
          onSave={createTask}
        />
      )}

      {adding && <AddContactModal store={store} onClose={() => setAdding(false)} onSave={add} onViewContact={view} />}

      {editing && (
        <EditContactModal
          contact={editing}
          store={store}
          onClose={() => setEditingId(null)}
          onSave={save}
          onViewContact={view}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={t('contacts.delete.title', { name: fullName(deleting) })}
          description={t('contacts.delete.description')}
          confirmLabel={t('contacts.actions.delete')}
          loading={removing}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default ContactsPage
