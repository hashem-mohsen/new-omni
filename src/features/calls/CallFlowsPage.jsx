// =============================================================
// <CallFlowsPage /> – Figma "Calls · Call flows"
//   <TopBar /> (Dashboard / Calls / Call flows + "Create call flow"), then one card:
//   toolbar: All · Active · Draft (counts) | search · WhatsApp number filter (C-09)
//   table: Call flow (icon · name · what it collects) | Steps | WhatsApp number |
//          Last edited (day · by …) | Status | Edit · ⋯
// Row menu (C-08): Edit call flow · Duplicate · Set as default flow ·
//   Deactivate (Activate for drafts) | Delete call flow (confirm)
// States: loading / error, "No call flows yet", no search results.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import IconTile from '@/shared/components/IconTile/IconTile'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { useContactText } from '@/features/contacts/useContactText'
import { CallsEmpty, CallsLoading, CallsNoResults } from './components/CallsParts'
import { useCallsStore } from './callsStore'
import { FLOW_TABS, FLOW_TONES, copyFlow, fieldLabel, findById, flowIssues, issueCount, matchesFlowQuery, callsBreadcrumb } from './calls.utils'
import '@/features/contacts/Contacts.scss'
import './Calls.scss'

const NO_CHANNELS = []

function CallFlowsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const calls = useCallsStore()
  const text = useContactText(NO_CHANNELS)
  const { flows, numbers, settings } = calls

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [numberFilter, setNumberFilter] = useState('all')
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)

  const matchesNumber = (flow) => numberFilter === 'all' || (numberFilter === 'none' ? !flow.numberId : flow.numberId === numberFilter)
  const rows = flows.filter((flow) => (tab === 'all' || flow.status === tab) && matchesNumber(flow) && matchesFlowQuery(flow, query))
  const counts = { all: flows.length, active: flows.filter((f) => f.status === 'active').length, draft: flows.filter((f) => f.status === 'draft').length }
  // 10 per page (decision P-02)
  const pager = usePagination(rows, 10, [tab, query, numberFilter])
  // TEMPORARY: /calls/flows?demo=empty previews the first-time state
  const isEmpty = calls.ready && (flows.length === 0 || params.get('demo') === 'empty')
  const searching = query.trim().length > 0

  // "Collects order number and phone" – from the flow's questions
  const collects = (flow) => {
    const labels = [...new Set(flow.steps.filter((step) => step.type === 'ask' && step.field).map((step) => fieldLabel(step.field, settings?.fields ?? [], calls.fields)))]
    if (!labels.length) return t('calls.flows.collectsNothing')
    const list = labels.length > 2 ? `${labels.slice(0, -1).join(', ')} ${t('calls.flows.and')} ${labels.at(-1)}` : labels.join(` ${t('calls.flows.and')} `)
    return t('calls.flows.collects', { list: list.toLowerCase() })
  }

  const duplicate = async (flow) => {
    await calls.saveFlow(copyFlow(flow, t('calls.flows.copySuffix')))
    toast(t('calls.flows.duplicated', { name: flow.name }))
  }

  const toggleStatus = async (flow) => {
    if (flow.status === 'draft' && issueCount(flowIssues(flow))) {
      // Can't activate an incomplete flow – the editor shows what's missing
      navigate(`/calls/flows/${flow.id}?activate=1`)
      return
    }
    await calls.setFlowStatus(flow, flow.status === 'active' ? 'draft' : 'active')
    toast(t(flow.status === 'active' ? 'calls.flows.deactivated' : 'calls.flows.activated', { name: flow.name }))
  }

  const setDefault = async (flow) => {
    await calls.setDefaultFlow(flow.id)
    toast(t('calls.flows.defaultSet', { name: flow.name }))
  }

  const remove = async () => {
    setRemoving(true)
    try {
      await calls.deleteFlow(deleting.id)
      toast(t('calls.flows.deleted', { name: deleting.name }))
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  const menuItems = (flow) => [
    { id: 'edit', label: t('calls.flows.actions.edit'), onSelect: () => navigate(`/calls/flows/${flow.id}`) },
    { id: 'duplicate', label: t('calls.flows.actions.duplicate'), onSelect: () => duplicate(flow) },
    ...(flow.status === 'active' && settings?.defaultFlowId !== flow.id
      ? [{ id: 'default', label: t('calls.flows.actions.setDefault'), onSelect: () => setDefault(flow) }]
      : []),
    { id: 'status', label: t(flow.status === 'active' ? 'calls.flows.actions.deactivate' : 'calls.flows.actions.activate'), onSelect: () => toggleStatus(flow) },
    { id: 'delete', divider: true, danger: true, label: t('calls.flows.actions.delete'), onSelect: () => setDeleting(flow) },
  ]

  const columns = [
    {
      key: 'flow',
      header: t('calls.flows.table.flow'),
      width: '28%',
      rowHeader: true,
      render: (flow) => (
        <button type="button" className="omni-call-cell" onClick={() => navigate(`/calls/flows/${flow.id}`)}>
          <IconTile icon="calls" tone="accent" size={30} iconSize={14} className="omni-call-flow-icon" />
          <span className="omni-call-cell__text">
            <bdi className="omni-call-cell__name">{flow.name}</bdi>
            <span className="omni-call-cell__sub">{collects(flow)}</span>
          </span>
        </button>
      ),
    },
    {
      key: 'steps',
      header: t('calls.flows.table.steps'),
      width: '11%',
      render: (flow) => <span className="omni-call-cell__value">{t('calls.flows.stepCount', { count: flow.steps.length })}</span>,
    },
    {
      key: 'number',
      header: t('calls.flows.table.number'),
      width: '17%',
      render: (flow) => <bdi className="omni-call-cell__value">{findById(numbers, flow.numberId)?.name ?? '—'}</bdi>,
    },
    {
      key: 'edited',
      header: t('calls.flows.table.edited'),
      width: '15%',
      render: (flow) => (
        <span className="omni-call-cell__text">
          <span className="omni-call-cell__value">{text.day(flow.editedAt)}</span>
          <span className="omni-call-cell__sub">{t('calls.flows.by', { name: flow.editedBy })}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: t('calls.flows.table.status'),
      width: '13%',
      render: (flow) => (
        <Pill tone={FLOW_TONES[flow.status]} size="sm" dot>
          {t(`calls.flows.status.${flow.status}`)}
        </Pill>
      ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('calls.flows.table.actions')}</span>,
      width: '16%',
      render: (flow) => (
        <span className="omni-call-actions">
          <Button size="sm" onClick={() => navigate(`/calls/flows/${flow.id}`)}>
            {t('calls.flows.edit')}
          </Button>
          <Menu size="lg" placement="auto" label={t('calls.flows.actions.more', { name: flow.name })} items={menuItems(flow)} />
        </span>
      ),
    },
  ]

  const footer = searching || !rows.length ? t('calls.results', { count: rows.length }) : t('calls.flows.showing', { shown: pager.rows.length, total: flows.length })

  return (
    <div className="omni-calls">
      <TopBar
        breadcrumb={callsBreadcrumb(t, [{ label: t('calls.flows.title') }])}
        title={t('calls.flows.title')}
        subtitle={t('calls.flows.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => navigate('/calls/flows/new')}>
            {t('calls.flows.create')}
          </Button>
        }
      />

      {!calls.ready ? (
        <CallsLoading />
      ) : (
        <section className={`omni-calls__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('calls.flows.title')}>
          {isEmpty ? (
            <CallsEmpty
              title={t('calls.flows.empty.title')}
              description={t('calls.flows.empty.description')}
              action={t('calls.flows.create')}
              onAction={() => navigate('/calls/flows/new')}
            />
          ) : (
            <>
              <div className="omni-calls__toolbar">
                <SegmentedTabs
                  label={t('calls.flows.filterBy')}
                  value={tab}
                  onChange={setTab}
                  items={FLOW_TABS.map((key) => ({ value: key, label: t(`calls.flows.tabs.${key}`), count: counts[key] }))}
                />
                <div className="omni-calls__search">
                  <SearchInput value={query} onChange={setQuery} placeholder={t('calls.flows.search')} />
                  <Select
                    label={t('calls.flows.numberFilter')}
                    value={numberFilter}
                    onChange={setNumberFilter}
                    align="end"
                    menuSize="lg"
                    options={[
                      { value: 'all', label: t('calls.flows.allNumbers'), divider: true },
                      ...numbers.map((item) => ({ value: item.id, label: item.name })),
                      { value: 'none', label: t('calls.flows.noNumber') },
                    ]}
                  />
                </div>
              </div>

              <DataTable
                label={t('calls.flows.title')}
                columns={columns}
                rows={pager.rows}
                rowKey={(flow) => flow.id}
                minWidth={860}
                className="omni-calls-table"
                empty={
                  searching ? (
                    <CallsNoResults
                      title={t('calls.flows.noResults.title', { query: query.trim() })}
                      description={t('calls.flows.noResults.description')}
                      onClear={() => setQuery('')}
                    />
                  ) : (
                    t('calls.flows.emptyFiltered')
                  )
                }
              />

              <Pagination
                className="omni-calls__footer"
                page={pager.page}
                pageCount={pager.pageCount}
                onChange={pager.setPage}
                label={t('calls.flows.pages')}
                summary={footer}
              />
            </>
          )}
        </section>
      )}

      {deleting && (
        <ConfirmDialog
          title={t('calls.flows.delete.title', { name: deleting.name })}
          description={t(deleting.status === 'draft' ? 'calls.flows.delete.descriptionDraft' : 'calls.flows.delete.description')}
          confirmLabel={t('calls.flows.actions.delete')}
          loading={removing}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default CallFlowsPage
