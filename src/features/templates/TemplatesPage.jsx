// =============================================================
// <TemplatesPage /> – Figma "Campaigns · Message templates"
//   <TopBar /> Dashboard / Campaigns / Message templates + "Create template"
//   card: All · Approved · Pending · Rejected (counts) | search · All categories
//   table: Template (icon · name · body) | Category | Language | Meta status |
//          Last updated | Edit (on row hover – S-05) · ⋯
// Row menu: Preview · Use in campaign ("After approval" until approved – M-03) ·
//   Duplicate · Edit ("Re-review" for approved) | Delete template
// Editing an approved template asks first (Figma "Edit approved template").
// States: loading / error, "No message templates yet", no search results.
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
import { usePagination } from '@/shared/hooks/usePagination'
import { useContactText } from '@/features/contacts/useContactText'
import { ListEmpty, ListLoading, ListNoResults } from './components/ListParts'
import TemplateDrawer from './components/TemplateDrawer'
import { useTemplatesStore } from './templatesStore'
import { CATEGORIES, STATUS_TONES, TABS, findById, matchesQuery, templatesBreadcrumb } from './templates.utils'
import '@/features/contacts/Contacts.scss'
import './Templates.scss'

const PAGE_SIZE = 6
const NO_CHANNELS = []

function TemplatesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const store = useTemplatesStore()
  const text = useContactText(NO_CHANNELS)
  const { templates, accounts } = store

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [previewId, setPreviewId] = useState(null)
  const [editing, setEditing] = useState(null) // approved template → warning first
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)

  const rows = templates.filter((item) => (tab === 'all' || item.status === tab) && (category === 'all' || item.category === category) && matchesQuery(item, query))
  const counts = Object.fromEntries(TABS.map((key) => [key, key === 'all' ? templates.length : templates.filter((item) => item.status === key).length]))
  const pager = usePagination(rows, PAGE_SIZE, [tab, query, category])
  const isEmpty = store.ready && (templates.length === 0 || params.get('demo') === 'empty')
  const searching = query.trim().length > 0
  const preview = previewId ? findById(templates, previewId) : null

  const create = () => navigate('/campaigns/templates/new')
  const openEditor = (template) => navigate(`/campaigns/templates/${template.id}/edit`)
  const duplicate = (template) => navigate(`/campaigns/templates/new?from=${template.id}`)
  const useInCampaign = () => navigate('/campaigns/new') // M-04 – no prefill yet
  const requestEdit = (template) => (template.status === 'approved' ? setEditing(template) : openEditor(template))

  const remove = async () => {
    setRemoving(true)
    try {
      await store.deleteTemplate(deleting.id)
      toast(t('templates.deleted', { name: deleting.name }))
      if (previewId === deleting.id) setPreviewId(null)
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  const menuItems = (template) => {
    const approved = template.status === 'approved'
    return [
      { id: 'preview', label: t('templates.actions.preview'), onSelect: () => setPreviewId(template.id) },
      {
        id: 'use',
        label: t('templates.actions.use'),
        disabled: !approved,
        meta: approved ? undefined : t('templates.actions.afterApproval'),
        onSelect: useInCampaign,
      },
      { id: 'duplicate', label: t('templates.actions.duplicate'), onSelect: () => duplicate(template) },
      { id: 'edit', label: t('templates.actions.edit'), meta: approved ? t('templates.actions.reReview') : undefined, onSelect: () => requestEdit(template) },
      { id: 'delete', divider: true, danger: true, label: t('templates.actions.delete'), onSelect: () => setDeleting(template) },
    ]
  }

  const columns = [
    {
      key: 'template',
      header: t('templates.table.template'),
      width: '34%',
      rowHeader: true,
      render: (template) => (
        <button type="button" className="omni-asset-cell" onClick={() => setPreviewId(template.id)}>
          <IconTile icon="megaphone" tone="accent" size={30} iconSize={14} className="omni-asset-icon" />
          <span className="omni-asset-cell__text">
            <span className="omni-asset-cell__name" dir="ltr">
              {template.name}
            </span>
            <span className="omni-asset-cell__sub">
              <bdi>{template.body}</bdi>
            </span>
          </span>
        </button>
      ),
    },
    { key: 'category', header: t('templates.table.category'), width: '14%', render: (template) => <span className="omni-asset-cell__value">{t(`templates.categories.${template.category}`)}</span> },
    { key: 'language', header: t('templates.table.language'), width: '12%', render: (template) => <span className="omni-asset-cell__value">{t(`templates.languages.${template.language}`)}</span> },
    {
      key: 'status',
      header: t('templates.table.status'),
      width: '13%',
      render: (template) => (
        <Pill tone={STATUS_TONES[template.status]} size="sm" dot>
          {t(`templates.status.${template.status}`)}
        </Pill>
      ),
    },
    { key: 'updated', header: t('templates.table.updated'), width: '12%', render: (template) => <span className="omni-asset-cell__value">{text.day(template.updatedAt)}</span> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('templates.table.actions')}</span>,
      width: '15%',
      render: (template) => (
        <span className="omni-asset-actions">
          <Button size="sm" className="omni-asset-actions__edit" onClick={() => requestEdit(template)}>
            {t('templates.actions.editShort')}
          </Button>
          <Menu size="lg" placement="auto" label={t('templates.actions.more', { name: template.name })} items={menuItems(template)} />
        </span>
      ),
    },
  ]

  const footer = searching || !rows.length ? t('templates.results', { count: rows.length }) : t('templates.showing', { from: pager.from, to: pager.to, total: rows.length })

  return (
    <div className="omni-assets">
      <TopBar
        breadcrumb={templatesBreadcrumb(t, [{ label: t('templates.title') }])}
        title={t('templates.title')}
        subtitle={t('templates.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={create}>
            {t('templates.create')}
          </Button>
        }
      />

      {!store.ready ? (
        <ListLoading error={store.error} onRetry={store.reload} title={t('templates.loading')} errorTitle={t('templates.loadError')} />
      ) : (
        <section className={`omni-assets__card ${isEmpty ? 'is-empty' : ''}`} aria-label={t('templates.title')}>
          {isEmpty ? (
            <ListEmpty title={t('templates.empty.title')} description={t('templates.empty.description')} action={t('templates.empty.action')} onAction={create} />
          ) : (
            <>
              <div className="omni-assets__toolbar">
                <SegmentedTabs
                  label={t('templates.filterBy')}
                  value={tab}
                  onChange={setTab}
                  items={TABS.map((key) => ({ value: key, label: t(`templates.tabs.${key}`), count: counts[key] }))}
                />
                <div className="omni-assets__search">
                  <SearchInput value={query} onChange={setQuery} placeholder={t('templates.search')} />
                  <Select
                    label={t('templates.categoryFilter')}
                    value={category}
                    onChange={setCategory}
                    align="end"
                    menuSize="lg"
                    options={[
                      { value: 'all', label: t('templates.allCategories'), divider: true },
                      ...CATEGORIES.map((key) => ({ value: key, label: t(`templates.categories.${key}`), meta: templates.filter((item) => item.category === key).length })),
                    ]}
                  />
                </div>
              </div>

              <DataTable
                label={t('templates.title')}
                columns={columns}
                rows={pager.rows}
                rowKey={(template) => template.id}
                rowClassName={(template) => (template.id === store.highlightId ? 'is-highlighted' : '')}
                minWidth={860}
                className="omni-assets-table"
                empty={
                  searching ? (
                    <ListNoResults title={t('templates.noResults.title', { query: query.trim() })} description={t('templates.noResults.description')} onClear={() => setQuery('')} />
                  ) : (
                    t('templates.emptyFiltered')
                  )
                }
              />

              <Pagination className="omni-assets__footer" page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('templates.pages')} summary={footer} />
            </>
          )}
        </section>
      )}

      {preview && (
        <TemplateDrawer
          template={preview}
          accounts={accounts}
          onClose={() => setPreviewId(null)}
          onUse={useInCampaign}
          onEdit={() => {
            setPreviewId(null)
            requestEdit(preview)
          }}
          onDuplicate={() => duplicate(preview)}
        />
      )}

      {editing && (
        <ConfirmDialog
          tone="warning"
          title={t('templates.editApproved.title')}
          description={t('templates.editApproved.description', { name: editing.name })}
          confirmLabel={t('templates.editApproved.confirm')}
          secondaryAction={{ label: t('templates.editApproved.duplicate'), onClick: () => duplicate(editing) }}
          onConfirm={() => openEditor(editing)}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={t('templates.delete.title', { name: deleting.name })}
          description={t('templates.delete.description')}
          confirmLabel={t('templates.actions.delete')}
          loading={removing}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

export default TemplatesPage
