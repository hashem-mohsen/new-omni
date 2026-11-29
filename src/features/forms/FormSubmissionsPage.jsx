// =============================================================
// <FormSubmissionsPage /> – Figma "WhatsApp forms — Submissions (Delivery address)"
//   /campaigns/forms/:id
//   <TopBar /> … / WhatsApp forms / <form> + Export CSV · Edit form
//     subtitle "1,284 submissions · Synced with Meta · Customer Support"
//   card: All · Today · This week (counts) | search by name or phone · All accounts
//   table: Contact (avatar · name) | first 3 fields after the name (W-13) |
//          Submitted | Open chat (→ Inbox – W-15)
// Export CSV = the rows with the current filters (W-15). 6 per page (S-06).
// A form that isn't synced has no submissions yet (W-11).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import DataTable from '@/shared/components/DataTable/DataTable'
import Avatar from '@/shared/components/Avatar/Avatar'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Pagination from '@/shared/components/Pagination/Pagination'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePagination } from '@/shared/hooks/usePagination'
import { useContactText } from '@/features/contacts/useContactText'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { ListLoading, ListNoResults } from '@/features/templates/components/ListParts'
import { templatesBreadcrumb } from '@/features/templates/templates.utils'
import { useFormsStore } from './formsStore'
import { SUBMISSION_TABS, findById, isThisWeek, isToday, matchesSubmission, submissionFields } from './forms.utils'
import '@/features/contacts/Contacts.scss'
import '@/features/templates/Templates.scss'
import './Forms.scss'

const PAGE_SIZE = 6
const NO_CHANNELS = []
const IN_TAB = { all: () => true, today: (item) => isToday(item.at), week: (item) => isThisWeek(item.at) }

function FormSubmissionsPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const store = useFormsStore()
  const form = findById(store.forms, id)
  const crumbs = templatesBreadcrumb(t, [{ label: t('forms.title'), to: '/campaigns/forms' }])

  if (!store.ready || !form) {
    return (
      <div className="omni-assets">
        <TopBar breadcrumb={crumbs} title={t('forms.title')} />
        {!store.ready ? (
          <ListLoading error={store.error} onRetry={store.reload} title={t('forms.loading')} errorTitle={t('forms.loadError')} />
        ) : (
          <section className="omni-assets__card">
            <EmptyState icon="megaphone" title={t('forms.builder.notFound')} />
          </section>
        )}
      </div>
    )
  }

  return <Submissions key={id} form={form} />
}

function Submissions({ form }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const store = useFormsStore()
  const { number, locale } = useFormat()
  const text = useContactText(NO_CHANNELS)

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [account, setAccount] = useState('all')

  const synced = form.status === 'synced'
  const all = store.submissions.filter((item) => item.formId === form.id)
  const rows = all.filter((item) => IN_TAB[tab](item) && (account === 'all' || item.accountId === account) && matchesSubmission(item, query))
  const counts = Object.fromEntries(SUBMISSION_TABS.map((key) => [key, all.filter(IN_TAB[key]).length]))
  const pager = usePagination(rows, PAGE_SIZE, [tab, query, account])
  const fields = submissionFields(form)
  const searching = query.trim().length > 0
  const accountName = findById(store.accounts, form.accountId)?.name

  const valueOf = (submission, field) => {
    const value = submission.values[field.id]
    if (!value) return '—'
    return field.type === 'date' ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(value)) : value
  }

  const exportCsv = () => {
    const header = [t('forms.submissions.contact'), ...form.fields.map((item) => item.label), t('forms.submissions.submitted')]
    const lines = rows.map((item) => [item.contact, ...form.fields.map((field) => valueOf(item, field)), new Date(item.at).toLocaleString()])
    downloadFile(`${form.name.toLowerCase().replace(/\s+/g, '-')}-submissions.csv`, toCsv([header, ...lines]))
  }

  const columns = [
    {
      key: 'contact',
      header: t('forms.submissions.contact'),
      width: '22%',
      rowHeader: true,
      render: (item) => (
        <span className="omni-submission-contact">
          <Avatar name={item.contact} size={26} />
          <bdi className="omni-asset-cell__name">{item.contact}</bdi>
        </span>
      ),
    },
    ...fields.map((field) => ({
      key: field.id,
      header: field.label,
      render: (item) => (
        <bdi className="omni-asset-cell__value omni-submission-value" dir={field.type === 'phone' ? 'ltr' : 'auto'}>
          {valueOf(item, field)}
        </bdi>
      ),
    })),
    { key: 'at', header: t('forms.submissions.submitted'), width: '14%', render: (item) => <span className="omni-asset-cell__value">{text.dayTime(item.at)}</span> },
    {
      key: 'chat',
      header: <span className="visually-hidden">{t('forms.submissions.actions')}</span>,
      width: '11%',
      render: (item) => (
        <button type="button" className="omni-submission-chat" onClick={() => navigate('/inbox')} aria-label={t('forms.submissions.openChatFor', { name: item.contact })}>
          {t('forms.submissions.openChat')}
        </button>
      ),
    },
  ]

  const footer = searching || !rows.length ? t('forms.submissions.results', { count: rows.length }) : t('forms.submissions.showing', { from: pager.from, to: pager.to, total: number(rows.length) })
  const subtitle = [
    t('forms.submissions.count', { count: all.length, value: number(all.length) }),
    t(synced ? 'forms.submissions.synced' : 'forms.status.notSynced'),
    accountName,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="omni-assets">
      <TopBar
        breadcrumb={templatesBreadcrumb(t, [{ label: t('forms.title'), to: '/campaigns/forms' }, { label: form.name }])}
        title={form.name}
        subtitle={subtitle}
        actions={
          <>
            <Button size="lg" disabled={!rows.length} onClick={exportCsv}>
              {t('forms.submissions.export')}
            </Button>
            <Button variant="primary" size="lg" onClick={() => navigate(`/campaigns/forms/${form.id}/edit`)}>
              {t('forms.actions.edit')}
            </Button>
          </>
        }
      />

      <section className={`omni-assets__card ${!synced ? 'is-empty' : ''}`} aria-label={t('forms.submissions.title')}>
        {!synced ? (
          <EmptyState icon="megaphone" title={t('forms.submissions.notSyncedTitle')} description={t('forms.submissions.notSyncedText')}>
            <Button variant="primary" loading={store.sync?.formId === form.id} onClick={() => store.startSync(form)}>
              {t('forms.actions.sync')}
            </Button>
          </EmptyState>
        ) : (
          <>
            <div className="omni-assets__toolbar">
              <SegmentedTabs
                label={t('forms.submissions.filterBy')}
                value={tab}
                onChange={setTab}
                items={SUBMISSION_TABS.map((key) => ({ value: key, label: t(`forms.submissions.tabs.${key}`), count: counts[key] }))}
              />
              <div className="omni-assets__search">
                <SearchInput value={query} onChange={setQuery} placeholder={t('forms.submissions.search')} />
                <Select
                  label={t('forms.accountFilter')}
                  value={account}
                  onChange={setAccount}
                  align="end"
                  menuSize="lg"
                  options={[{ value: 'all', label: t('forms.allAccounts'), divider: true }, ...store.accounts.map((item) => ({ value: item.id, label: item.name }))]}
                />
              </div>
            </div>

            <DataTable
              label={t('forms.submissions.title')}
              columns={columns}
              rows={pager.rows}
              rowKey={(item) => item.id}
              minWidth={860}
              className="omni-assets-table"
              empty={
                searching ? (
                  <ListNoResults title={t('forms.submissions.noResults.title', { query: query.trim() })} description={t('forms.submissions.noResults.description')} onClear={() => setQuery('')} />
                ) : (
                  t(all.length ? 'forms.submissions.emptyFiltered' : 'forms.submissions.empty')
                )
              }
            />

            <Pagination className="omni-assets__footer" page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('forms.submissions.pages')} summary={footer} />
          </>
        )}
      </section>
    </div>
  )
}

export default FormSubmissionsPage
