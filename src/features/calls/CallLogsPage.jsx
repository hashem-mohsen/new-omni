// =============================================================
// <CallLogsPage /> – Figma "Calls · Call logs"
//   <TopBar /> (Dashboard / Calls / Call logs + "Export CSV"), then one card:
//   toolbar: All · Completed · Missed · Failed (counts) | search · call flow filter
//   table + footer ("Showing 1–7 of 312 calls" / "0 results")
// States: loading / error, "No calls yet" (→ Call settings – C-04), no results.
// Overlays: call details drawer · Create task (the Tasks dialog, shared task store).
// Export CSV downloads the rows shown with the current filters (C-03).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { useContactText } from '@/features/contacts/useContactText'
import { formatPhone } from '@/features/contacts/contacts.utils'
import TaskFormModal from '@/features/tasks/components/TaskFormModal'
import { useTasksStore } from '@/features/tasks/tasksStore'
import { useTaskCreatedToast } from '@/features/tasks/useTaskCreatedToast'
import CallLogTable from './components/CallLogTable'
import CallDrawer from './components/CallDrawer'
import { CallsEmpty, CallsLoading, CallsNoResults } from './components/CallsParts'
import { useCallsStore } from './callsStore'
import { LOG_TABS, downloadFile, findById, formatDuration, matchesLogQuery, toCsv, callsBreadcrumb } from './calls.utils'
import '@/features/contacts/Contacts.scss'
import '@/features/tasks/Tasks.scss'
import './Calls.scss'

function CallLogsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { number } = useFormat()
  const [params] = useSearchParams()
  const calls = useCallsStore()
  const tasksStore = useTasksStore()
  // Channel accounts → the task dialog can name the contact's conversations
  const text = useContactText(tasksStore.channelAccounts)
  const showTaskCreated = useTaskCreatedToast(tasksStore.agents, text)

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [flowFilter, setFlowFilter] = useState('all')
  const [viewingId, setViewingId] = useState(null)
  const [taskFor, setTaskFor] = useState(null) // contact id

  const { logs, flows, summary } = calls
  const rows = logs.filter(
    (log) => (tab === 'all' || log.status === tab) && (flowFilter === 'all' || log.flowId === flowFilter) && matchesLogQuery(log, query),
  )
  // 10 per page (decision P-02)
  const pager = usePagination(rows, 10, [tab, query, flowFilter])
  // TEMPORARY: /calls/logs?demo=empty previews the first-time state
  const isEmpty = calls.ready && (logs.length === 0 || params.get('demo') === 'empty')
  const searching = query.trim().length > 0
  const counts = summary ? { all: summary.total, completed: summary.completed, missed: summary.missed, failed: summary.failed } : {}
  const total = flowFilter === 'all' ? counts[tab] : summary?.flows[flowFilter] ?? rows.length
  const footer =
    searching || !rows.length ? t('calls.results', { count: rows.length }) : t('calls.logs.showing', { from: pager.from, to: pager.to, total: number(total) })

  const exportCsv = () => {
    const header = ['caller', 'phone', 'flow', 'duration', 'status', 'date'].map((key) => t(`calls.logs.csv.${key}`))
    const lines = rows.map((log) => [
      log.caller ?? t('calls.logs.unknownCaller'),
      formatPhone(log.phone),
      findById(flows, log.flowId)?.name ?? '',
      formatDuration(log.duration),
      t(`calls.logs.status.${log.status}`),
      new Date(log.at).toLocaleString(),
    ])
    downloadFile('call-logs.csv', toCsv([header, ...lines]))
  }

  const copyPhone = async (log) => {
    try {
      await navigator.clipboard.writeText(log.phone)
      toast(t('calls.logs.copied'))
    } catch {
      toast(t('calls.logs.copyFailed'), { tone: 'danger' })
    }
  }

  const createTask = async (values) => {
    const created = await tasksStore.addTask(values)
    setTaskFor(null)
    showTaskCreated(created, () => navigate(`/tasks?task=${created.id}`))
  }

  const viewing = findById(logs, viewingId)

  return (
    <div className="omni-calls">
      <TopBar
        breadcrumb={callsBreadcrumb(t, [{ label: t('calls.logs.title') }])}
        title={t('calls.logs.title')}
        subtitle={t('calls.logs.subtitle')}
        actions={
          <Button variant="primary" size="lg" onClick={exportCsv} disabled={!calls.ready || isEmpty || !rows.length}>
            {t('calls.logs.export')}
          </Button>
        }
      />

      {!calls.ready ? (
        <CallsLoading />
      ) : (
        <section className={`omni-calls__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('calls.logs.title')}>
          {isEmpty ? (
            <CallsEmpty
              title={t('calls.logs.empty.title')}
              description={t('calls.logs.empty.description')}
              action={t('calls.logs.empty.action')}
              onAction={() => navigate('/calls/settings')}
            />
          ) : (
            <>
              <div className="omni-calls__toolbar">
                <SegmentedTabs
                  label={t('calls.logs.filterBy')}
                  value={tab}
                  onChange={setTab}
                  items={LOG_TABS.map((key) => ({ value: key, label: t(`calls.logs.tabs.${key}`), count: counts[key] }))}
                />
                <div className="omni-calls__search">
                  <SearchInput value={query} onChange={setQuery} placeholder={t('calls.logs.search')} />
                  <Select
                    label={t('calls.logs.flowFilter')}
                    value={flowFilter}
                    onChange={setFlowFilter}
                    align="end"
                    menuSize="lg"
                    options={[
                      { value: 'all', label: t('calls.logs.allFlows'), divider: true },
                      ...flows
                        .filter((flow) => summary.flows[flow.id])
                        .map((flow) => ({ value: flow.id, label: flow.name, meta: number(summary.flows[flow.id]) })),
                    ]}
                  />
                </div>
              </div>

              <CallLogTable
                rows={pager.rows}
                flows={flows}
                text={text}
                empty={
                  searching ? (
                    <CallsNoResults
                      title={t('calls.logs.noResults.title', { query: query.trim() })}
                      description={t('calls.logs.noResults.description')}
                      onClear={() => setQuery('')}
                    />
                  ) : (
                    t('calls.logs.emptyFiltered')
                  )
                }
                onView={(log) => setViewingId(log.id)}
                onCreateTask={(log) => setTaskFor(log.contactId)}
                onCopy={copyPhone}
              />

              <Pagination
                className="omni-calls__footer"
                page={pager.page}
                pageCount={pager.pageCount}
                onChange={pager.setPage}
                label={t('calls.logs.pages')}
                summary={footer}
              />
            </>
          )}
        </section>
      )}

      {viewing && (
        <CallDrawer
          log={viewing}
          flows={flows}
          numbers={calls.numbers}
          text={text}
          onClose={() => setViewingId(null)}
          onCreateTask={(log) => setTaskFor(log.contactId)}
        />
      )}

      {taskFor && tasksStore.contacts.length > 0 && (
        <TaskFormModal
          mode="create"
          contactId={taskFor}
          store={{ contacts: tasksStore.contacts, agents: tasksStore.agents }}
          text={text}
          onClose={() => setTaskFor(null)}
          onSave={createTask}
        />
      )}
    </div>
  )
}

export default CallLogsPage
