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
// Data (phase C-1): the list comes from the API – filtered, searched and paged
// on the server, 10 a page. The actions are still mock (GAP-CT05).
// The loading / error screen shows only until the first page arrives; later
// pages keep the table on screen while they load.
// =============================================================
import { useEffect, useState } from 'react'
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
import { useFormat } from '@/shared/hooks/useFormat'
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
import { CONTACTS_PAGE_SIZE, getChannelAccounts, getContact, getContacts } from './contacts.api'
import { PLATFORMS } from '@/features/channels/channels.utils'
import { TABS, findById, fullName } from './contacts.utils'
import './Contacts.scss'

const DEFAULT_FILTERS = { tab: 'all', query: '', channel: 'all', page: 1 }
// Wait this long after the last keystroke before searching
const SEARCH_DELAY_MS = 300

function ContactsPage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [q, setQ] = useState('') // filters.query after the search delay

  useEffect(() => {
    const timer = setTimeout(() => setQ(filters.query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.query])

  const params = { tab: filters.tab, q, channel: filters.channel === 'all' ? '' : filters.channel, page: filters.page }
  const { data, error, reload } = useApiData(getContacts, params)
  const { data: channelAccounts } = useApiData(getChannelAccounts)

  // Any filter change goes back to page 1
  const changeFilters = (changes) => setFilters((current) => ({ ...current, page: 1, ...changes }))

  if (data) {
    return (
      <Contacts
        initial={{ ...data, channelAccounts: channelAccounts ?? [] }}
        filters={filters}
        onFiltersChange={changeFilters}
        onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
        onListChange={reload}
      />
    )
  }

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

function Contacts({ initial, filters, onFiltersChange, onPageChange, onListChange }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { number } = useFormat()
  const [params, setParams] = useSearchParams()
  const store = useContacts(initial, { onListChange })
  const { contacts, counts } = store
  const text = useContactText(store.channelAccounts)
  const navigate = useNavigate()
  const tasks = useTasksStore()
  const showTaskCreated = useTaskCreatedToast(store.agents, text)

  const { tab, query, channel, page } = filters
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null) // contact
  const [taskFor, setTaskFor] = useState(null) // contact id – Create task dialog
  const [removing, setRemoving] = useState(false)
  // Opened from another page via ?contact=<id> (e.g. a task's "View contact")
  const [viewingId, setViewingId] = useState(() => params.get('contact'))

  // Edit opens once the contact is loaded – the list row has one `name`, the
  // dialog needs first / last name (getContact splits them)
  const { data: editDetail } = useApiData(getContact, { key: editingId })
  const editing = editingId && editDetail?.id === editingId ? editDetail : null
  // The drawer loads the contact itself – it may not be on this page (e.g. just added)
  const { data: viewedDetail } = useApiData(getContact, { key: viewingId })
  const viewed = findById(contacts, viewingId)
  const viewing = viewingId ? (viewedDetail?.id === viewingId ? { ...viewedDetail, agentId: viewed?.agentId ?? viewedDetail.agentId } : viewed) : null

  // The server already filtered / searched / paged the rows
  const rows = contacts
  const { total } = initial
  const pageCount = Math.max(1, Math.ceil(total / CONTACTS_PAGE_SIZE))
  const from = (page - 1) * CONTACTS_PAGE_SIZE + 1

  // No contacts at all (not just none for the current filters) – GAP-CT07
  const isEmpty = (counts.tabs.all ?? 0) === 0
  const searching = query.trim().length > 0

  const footer = searching
    ? t('contacts.results', { count: total })
    : rows.length
      ? t('contacts.showing', { from: number(from), to: number(from + rows.length - 1), total: number(total) })
      : t('contacts.results', { count: 0 })

  // A contact named in another dialog (duplicate number, toast) → open its details
  const view = (contact) => {
    setAdding(false)
    setEditingId(null)
    setViewingId(contact.id)
  }

  // The dialog stays open (and shows nothing new) when the API refuses – the toast says why
  const add = async (values) => {
    let created
    try {
      created = await store.addContact(values)
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      throw failure
    }
    setAdding(false)
    toast(t('contacts.add.toastTitle'), {
      tone: 'dark',
      description: created.agentName
        ? t('contacts.add.toastAssigned', { name: created.name, agent: created.agentName })
        : t('contacts.add.toastAdded', { name: created.name }),
      action: { label: t('contacts.actions.view'), onClick: () => setViewingId(created.id) },
    })
  }

  // The dialog stays open when the API refuses – the toast says why
  const save = async (values) => {
    try {
      await store.updateContact(editingId, { ...values, phone: values.phone || null })
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      throw failure
    }
    setEditingId(null)
    toast(t('contacts.edit.saved'))
  }

  // Saved on the server; a refusal keeps the dialog open with a toast
  const createTask = async (values) => {
    let created
    try {
      created = await tasks.addTask(values)
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
      throw failure
    }
    setTaskFor(null)
    // "View task" opens it on the Tasks page
    showTaskCreated({ dueAt: values.dueAt, agentId: values.agentId }, () => navigate(`/tasks?task=${created.id}`))
  }

  const remove = async () => {
    setRemoving(true)
    try {
      await store.removeContact(deleting.id)
      if (viewingId === deleting.id) setViewingId(null)
      toast(t('contacts.deleted', { name: fullName(deleting) }))
      setDeleting(null)
    } catch (failure) {
      toast(failure.message, { tone: 'danger' })
    } finally {
      setRemoving(false)
    }
  }

  const empty = searching ? (
    <ContactsNoResults query={query} onClear={() => onFiltersChange({ query: '' })} onAdd={() => setAdding(true)} />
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
                onChange={(value) => onFiltersChange({ tab: value })}
                items={TABS.map((key) => ({ value: key, label: t(`contacts.tabs.${key}`), count: counts.tabs[key] ?? 0 }))}
              />
              <div className="omni-contacts__search">
                <SearchInput value={query} onChange={(value) => onFiltersChange({ query: value })} placeholder={t('contacts.search')} />
                <Select
                  label={t('contacts.channelFilter')}
                  value={channel}
                  onChange={(value) => onFiltersChange({ channel: value })}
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
              rows={rows}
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
              page={page}
              pageCount={pageCount}
              onChange={onPageChange}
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
          store={{ contacts, agents: store.agents }}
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
