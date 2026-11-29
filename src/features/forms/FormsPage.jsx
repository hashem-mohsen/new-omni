// =============================================================
// <FormsPage /> – Figma "Campaigns · WhatsApp forms"
//   <TopBar /> Dashboard / Campaigns / WhatsApp forms + "Create form"
//   card: All · Synced · Not synced (counts) | search · All accounts
//   table: Form (icon · name · fields) | Fields | Meta sync | Submissions |
//          Last updated | Edit (on row hover – S-05) · ⋯
// Row menu: Edit form · Preview (drawer – W-10) · Sync with Meta (also for
//   synced forms – W-09) · View submissions ("After sync" – W-11) ·
//   Duplicate | Delete form (confirm – W-16, toast – W-17)
// "Syncing with Meta" is shown by <FormsProvider /> (keeps going when closed).
// 6 per page (S-06) · ?demo=empty previews the empty state (TEMPORARY).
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
import Pagination from '@/shared/components/Pagination/Pagination'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePagination } from '@/shared/hooks/usePagination'
import { useContactText } from '@/features/contacts/useContactText'
import { ListEmpty, ListLoading, ListNoResults } from '@/features/templates/components/ListParts'
import { templatesBreadcrumb } from '@/features/templates/templates.utils'
import FormDrawer from './components/FormDrawer'
import { useFormsStore } from './formsStore'
import { STATUS_TONES, TABS, copyForm, findById, matchesQuery } from './forms.utils'
import '@/features/contacts/Contacts.scss'
import '@/features/templates/Templates.scss'
import './Forms.scss'

const PAGE_SIZE = 6
const NO_CHANNELS = []

function FormsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const store = useFormsStore()
  const text = useContactText(NO_CHANNELS)
  const { number } = useFormat()
  const { forms, accounts, submissions } = store

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [account, setAccount] = useState('all')
  const [previewId, setPreviewId] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)

  const synced = (form) => form.status === 'synced'
  const inTab = (form) => tab === 'all' || (tab === 'synced' ? synced(form) : !synced(form))
  const rows = forms.filter((form) => inTab(form) && (account === 'all' || form.accountId === account) && matchesQuery(form, query))
  const counts = { all: forms.length, synced: forms.filter(synced).length, notSynced: forms.filter((form) => !synced(form)).length }
  const pager = usePagination(rows, PAGE_SIZE, [tab, query, account])
  const isEmpty = store.ready && (forms.length === 0 || params.get('demo') === 'empty')
  const searching = query.trim().length > 0
  const preview = previewId ? findById(forms, previewId) : null
  const countFor = (form) => submissions.filter((item) => item.formId === form.id).length

  const create = () => navigate('/campaigns/forms/new')
  const edit = (form) => navigate(`/campaigns/forms/${form.id}/edit`)
  const openSubmissions = (form) => navigate(`/campaigns/forms/${form.id}`)

  const duplicate = async (form) => {
    const saved = await store.saveForm(copyForm(form, t('forms.copySuffix')))
    toast(t('forms.duplicated', { name: saved.name }))
  }

  const remove = async () => {
    setRemoving(true)
    try {
      await store.deleteForm(deleting.id)
      toast(t('forms.deleted', { name: deleting.name }))
      if (previewId === deleting.id) setPreviewId(null)
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  // "Name, phone, address, city" – the field labels, "and more" after 3
  const summary = (form) => {
    const labels = form.fields.map((item) => item.label.trim()).filter(Boolean)
    if (!labels.length) return t('forms.noFields')
    return labels.length > 4 ? t('forms.andMore', { list: labels.slice(0, 3).join(', ') }) : labels.join(', ')
  }

  const menuItems = (form) => [
    { id: 'edit', label: t('forms.actions.edit'), onSelect: () => edit(form) },
    { id: 'preview', label: t('forms.actions.preview'), onSelect: () => setPreviewId(form.id) },
    { id: 'sync', label: t('forms.actions.sync'), disabled: store.sync?.formId === form.id, onSelect: () => store.startSync(form) },
    {
      id: 'submissions',
      label: t('forms.actions.submissions'),
      disabled: !synced(form),
      meta: synced(form) ? undefined : t('forms.actions.afterSync'),
      onSelect: () => openSubmissions(form),
    },
    { id: 'duplicate', label: t('forms.actions.duplicate'), onSelect: () => duplicate(form) },
    { id: 'delete', divider: true, danger: true, label: t('forms.actions.delete'), onSelect: () => setDeleting(form) },
  ]

  const columns = [
    {
      key: 'form',
      header: t('forms.table.form'),
      width: '32%',
      rowHeader: true,
      render: (form) => (
        <button type="button" className="omni-asset-cell" onClick={() => (synced(form) ? openSubmissions(form) : edit(form))}>
          <IconTile icon="megaphone" tone="accent" size={30} iconSize={14} className="omni-asset-icon" />
          <span className="omni-asset-cell__text">
            <bdi className="omni-asset-cell__name">{form.name}</bdi>
            <span className="omni-asset-cell__sub">{summary(form)}</span>
          </span>
        </button>
      ),
    },
    { key: 'fields', header: t('forms.table.fields'), width: '12%', render: (form) => <span className="omni-asset-cell__value">{t('forms.fieldCount', { count: form.fields.length })}</span> },
    {
      key: 'sync',
      header: t('forms.table.sync'),
      width: '14%',
      render: (form) => (
        <Pill tone={STATUS_TONES[form.status]} size="sm" dot>
          {t(`forms.status.${form.status}`)}
        </Pill>
      ),
    },
    {
      key: 'submissions',
      header: t('forms.table.submissions'),
      width: '13%',
      render: (form) => <span className="omni-asset-cell__value">{synced(form) && countFor(form) ? number(countFor(form)) : '—'}</span>,
    },
    { key: 'updated', header: t('forms.table.updated'), width: '13%', render: (form) => <span className="omni-asset-cell__value">{text.day(form.updatedAt)}</span> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('forms.table.actions')}</span>,
      width: '16%',
      render: (form) => (
        <span className="omni-asset-actions">
          <Button size="sm" className="omni-asset-actions__edit" onClick={() => edit(form)}>
            {t('forms.actions.editShort')}
          </Button>
          <Menu size="lg" placement="auto" label={t('forms.actions.more', { name: form.name })} items={menuItems(form)} />
        </span>
      ),
    },
  ]

  const footer = searching || !rows.length ? t('forms.results', { count: rows.length }) : t('forms.showing', { shown: pager.rows.length, total: rows.length })
  const deletingCount = deleting ? countFor(deleting) : 0

  return (
    <div className="omni-assets">
      <TopBar
        breadcrumb={templatesBreadcrumb(t, [{ label: t('forms.title') }])}
        title={t('forms.title')}
        subtitle={t('forms.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={create}>
            {t('forms.create')}
          </Button>
        }
      />

      {!store.ready ? (
        <ListLoading error={store.error} onRetry={store.reload} title={t('forms.loading')} errorTitle={t('forms.loadError')} />
      ) : (
        <section className={`omni-assets__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('forms.title')}>
          {isEmpty ? (
            <ListEmpty title={t('forms.empty.title')} description={t('forms.empty.description')} action={t('forms.empty.action')} onAction={create} />
          ) : (
            <>
              <div className="omni-assets__toolbar">
                <SegmentedTabs
                  label={t('forms.filterBy')}
                  value={tab}
                  onChange={setTab}
                  items={TABS.map((key) => ({ value: key, label: t(`forms.tabs.${key}`), count: counts[key] }))}
                />
                <div className="omni-assets__search">
                  <SearchInput value={query} onChange={setQuery} placeholder={t('forms.search')} />
                  <Select
                    label={t('forms.accountFilter')}
                    value={account}
                    onChange={setAccount}
                    align="end"
                    menuSize="lg"
                    options={[{ value: 'all', label: t('forms.allAccounts'), divider: true }, ...accounts.map((item) => ({ value: item.id, label: item.name }))]}
                  />
                </div>
              </div>

              <DataTable
                label={t('forms.title')}
                columns={columns}
                rows={pager.rows}
                rowKey={(form) => form.id}
                rowClassName={(form) => (form.id === store.highlightId ? 'is-highlighted' : '')}
                minWidth={860}
                className="omni-assets-table"
                empty={
                  searching ? (
                    <ListNoResults title={t('forms.noResults.title', { query: query.trim() })} description={t('forms.noResults.description')} onClear={() => setQuery('')} />
                  ) : (
                    t('forms.emptyFiltered')
                  )
                }
              />

              <Pagination className="omni-assets__footer" page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('forms.pages')} summary={footer} />
            </>
          )}
        </section>
      )}

      {preview && (
        <FormDrawer
          form={preview}
          accounts={accounts}
          submissions={countFor(preview)}
          syncing={store.sync?.formId === preview.id}
          onClose={() => setPreviewId(null)}
          onEdit={() => edit(preview)}
          onSync={() => {
            setPreviewId(null)
            store.startSync(preview)
          }}
          onSubmissions={() => openSubmissions(preview)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={t('forms.delete.title', { name: deleting.name })}
          description={deletingCount ? t('forms.delete.description', { count: deletingCount, value: number(deletingCount) }) : t('forms.delete.descriptionEmpty')}
          confirmLabel={t('forms.actions.delete')}
          loading={removing}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default FormsPage
