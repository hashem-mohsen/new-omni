// =============================================================
// Admin Website › Contact leads – /admin/website/contact-leads
// (Figma "Website · Contact leads — Default")
//   <TopBar /> Admin / Website / Contact leads · [⤓ Export]
//   card: [search name, email or mobile] · table ·
//         "Showing 1–4 of 4 messages" · Rows per page [25 ⌄] · pages
// View → message drawer (Reply by email · Delete). 🗑 → confirm
// (del_cotact_entry) → toast + reload; deleting from the drawer closes it.
// States: loading (skeleton rows), error (retry), "No messages yet",
// no results (+ Clear search).
// Data: get_contact_leads, newest first, searched and paged in the browser.
// Export = CSV of the rows that match the search (GAP-L06).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Pagination from '@/shared/components/Pagination/Pagination'
import Panel from '@/shared/components/Panel/Panel'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { usePagination } from '@/shared/hooks/usePagination'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { CardEmpty } from '../components/AdminCard'
import { DeleteLeadDialog, LeadDrawer, LeadTable } from '../components/ContactLeadParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getContactLeads } from '../admin.api'
import { PAGE_SIZE, filterLeads } from '../contactLeads.utils'

function TableSkeleton() {
  return (
    <div className="omni-admin-companies__skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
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

function AdminContactLeadsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { data, loading, error, reload } = useApiData(getContactLeads)
  const [query, setQuery] = useState('')
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  // Lead ids – deleting from the drawer keeps the drawer underneath
  const [viewingId, setViewingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const leads = data ?? []
  const rows = filterLeads(leads, query)
  const pager = usePagination(rows, pageSize, [query, pageSize])
  const viewing = viewingId !== null && leads.find((lead) => lead.id === viewingId)
  const deleting = deletingId !== null && leads.find((lead) => lead.id === deletingId)

  const afterDelete = (lead) => {
    setDeletingId(null)
    setViewingId(null)
    reload()
    toast(t('admin.contactLeads.deleted.title'), { description: t('admin.contactLeads.deleted.text', { name: lead.name || t('admin.contactLeads.details.unknown') }) })
  }

  const exportCsv = () => {
    const header = ['name', 'email', 'mobile', 'message', 'received'].map((key) => t(`admin.contactLeads.csv.${key}`))
    const lines = rows.map((lead) => [lead.name, lead.email, lead.mobile, lead.message, lead.createdAt ?? ''])
    downloadFile('contact-leads.csv', toCsv([header, ...lines]))
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.contactLeads.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.contactLeads.loading')}
          </p>
          <TableSkeleton />
        </Panel>
      )
    }

    if (leads.length === 0) {
      return (
        <Panel className="omni-admin-card omni-admin-companies omni-admin-empty-soft">
          <CardEmpty large icon="mail" title={t('admin.contactLeads.empty.title')} text={t('admin.contactLeads.empty.text')} />
        </Panel>
      )
    }

    return (
      <Panel className="omni-admin-card omni-admin-companies">
        <div className="omni-admin-companies__toolbar">
          <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.contactLeads.search')} className="omni-admin-companies__search" />
        </div>

        {error && <p className="omni-admin-companies__refresh-error">{t('admin.contactLeads.refreshError')}</p>}

        {rows.length === 0 ? (
          <CardEmpty large icon="search" title={t('admin.contactLeads.noResults.title', { query: query.trim() })} text={t('admin.contactLeads.noResults.text')}>
            <Button size="sm" onClick={() => setQuery('')}>
              {t('admin.contactLeads.noResults.clear')}
            </Button>
          </CardEmpty>
        ) : (
          <>
            <LeadTable rows={pager.rows} onView={(lead) => setViewingId(lead.id)} onDelete={(lead) => setDeletingId(lead.id)} />
            <Pagination
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
              label={t('admin.contactLeads.pages')}
              summary={t('admin.contactLeads.showing', { from: pager.from, to: pager.to, count: rows.length })}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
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
        breadcrumb={[{ label: t('sidebar.nav.website') }, { label: t('admin.contactLeads.title') }]}
        title={t('admin.contactLeads.title')}
        subtitle={t('admin.contactLeads.subtitle')}
        actions={
          <Button size="lg" icon="download" onClick={exportCsv} disabled={rows.length === 0}>
            {t('admin.contactLeads.export')}
          </Button>
        }
      />

      {content()}

      {viewing && <LeadDrawer lead={viewing} onDelete={() => setDeletingId(viewing.id)} onClose={() => setViewingId(null)} />}
      {deleting && <DeleteLeadDialog lead={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminContactLeadsPage
