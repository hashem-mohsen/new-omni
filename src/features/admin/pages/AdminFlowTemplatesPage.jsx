// =============================================================
// Admin Flow templates – /admin/flow-templates (Figma "Flow templates — Default")
//   <TopBar /> Admin / Flow templates · [+ New template]
//   card: [All 3 | WhatsApp chatbot 2 | Webhook automation 1]   [search templates]
//         table · "3 templates"
// Edit (row button) → the template dialog filled in → update_flow_template ·
// ⋯ Download JSON (the
// flow as a .json file) · Delete template (confirm).
// New template → dialog (name, type, description, flow JSON pasted or
// uploaded – the builder's export) → add_flow_template.
// States: loading (skeleton rows), error (retry), "No templates yet", no results.
// Data: get_flow_templates, filtered in the browser.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { CardEmpty } from '../components/AdminCard'
import { DeleteTemplateDialog, TemplateDialog, TemplateTable } from '../components/FlowTemplateParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getFlowTemplates } from '../admin.api'
import { TEMPLATE_TABS, countByType, filterTemplates } from '../flowTemplates.utils'

function TableSkeleton() {
  return (
    <div className="omni-admin-companies__skeleton" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="omni-admin-skeleton__person">
          <span className="omni-admin-bone omni-admin-bone--avatar" />
          <span>
            <span className="omni-admin-bone omni-admin-bone--name" />
            <span className="omni-admin-bone omni-admin-bone--detail" />
          </span>
        </span>
      ))}
    </div>
  )
}

function AdminFlowTemplatesPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { data, loading, error, reload } = useApiData(getFlowTemplates)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  // null | { id: null } (new) | { id } (edit)
  const [dialog, setDialog] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const templates = data ?? []
  const counts = countByType(templates)
  const rows = filterTemplates(templates, { type: tab, query })
  const editing = dialog?.id != null && templates.find((template) => template.id === dialog.id)
  const deleting = deletingId !== null && templates.find((template) => template.id === deletingId)

  // The flow as the builder exports it – pretty-printed, no BOM
  const download = (template) => {
    const name = `${template.title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'flow-template'}.json`
    const url = URL.createObjectURL(new Blob([JSON.stringify(template.flow, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: name }).click()
    URL.revokeObjectURL(url)
  }

  const afterSave = (template, { editing }) => {
    setDialog(null)
    reload()
    const key = editing ? 'saved' : 'created'
    toast(t(`admin.flowTemplates.${key}.title`), { description: t(`admin.flowTemplates.${key}.text`, { name: template.title }) })
  }

  const afterDelete = (template) => {
    setDeletingId(null)
    reload()
    toast(t('admin.flowTemplates.deleted.title'), { description: t('admin.flowTemplates.deleted.text', { name: template.title }) })
  }

  const newButton = (size) => (
    <Button variant="primary" size={size} icon="plus" onClick={() => setDialog({ id: null })}>
      {t('admin.flowTemplates.new.button')}
    </Button>
  )

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.flowTemplates.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.flowTemplates.loading')}
          </p>
          <TableSkeleton />
        </Panel>
      )
    }

    if (templates.length === 0) {
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <CardEmpty large icon="automation" title={t('admin.flowTemplates.empty.title')} text={t('admin.flowTemplates.empty.text')}>
            {newButton('md')}
          </CardEmpty>
        </Panel>
      )
    }

    return (
      <Panel className="omni-admin-card omni-admin-companies">
        <div className="omni-admin-companies__toolbar">
          <SegmentedTabs
            label={t('admin.flowTemplates.tabs.label')}
            value={tab}
            items={TEMPLATE_TABS.map((id) => ({ value: id, label: t(id === 'all' ? 'admin.flowTemplates.tabs.all' : `admin.flowTemplates.types.${id}`), count: counts[id] }))}
            onChange={setTab}
          />
          <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.flowTemplates.search')} className="omni-admin-companies__search" />
        </div>

        {error && <p className="omni-admin-companies__refresh-error">{t('admin.flowTemplates.refreshError')}</p>}

        {rows.length === 0 ? (
          <CardEmpty
            large
            icon="search"
            title={query.trim() ? t('admin.flowTemplates.noResults.title', { query: query.trim() }) : t('admin.flowTemplates.noResults.titleType')}
            text={t('admin.flowTemplates.noResults.text')}
          >
            <Button
              size="sm"
              onClick={() => {
                setQuery('')
                setTab('all')
              }}
            >
              {t('admin.orders.noResults.clear')}
            </Button>
          </CardEmpty>
        ) : (
          <>
            <TemplateTable rows={rows} onEdit={(template) => setDialog({ id: template.id })} onDownload={download} onDelete={(template) => setDeletingId(template.id)} />
            <p className="omni-pagination__summary omni-admin-templates__count">{t('admin.flowTemplates.count', { count: rows.length })}</p>
          </>
        )}
      </Panel>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('admin.flowTemplates.title') }]}
        title={t('admin.flowTemplates.title')}
        subtitle={t('admin.flowTemplates.subtitle')}
        actions={newButton('lg')}
      />

      {content()}

      {dialog && <TemplateDialog key={dialog.id ?? 'new'} template={editing || undefined} onSaved={afterSave} onClose={() => setDialog(null)} />}
      {deleting && <DeleteTemplateDialog template={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminFlowTemplatesPage
