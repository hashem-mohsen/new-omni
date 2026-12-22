// =============================================================
// Admin Orders – /admin/billing/orders (Figma "Orders — Default")
//   <TopBar /> Admin / Billing / Orders + Export
//   card: [search company or order ID] [≡ Filters]
//         table · "Showing 1–8 of 8 orders" · Rows per page [25 ⌄] · pages
//   [All 8 | Paid 5 | Pending 2] status tabs on the start side (no Failed –
//   the API has no failed orders, GAP-O02)
// States: loading (skeleton rows), error (retry), "No orders yet",
// no results (+ Clear filters). View / ⋯ = details drawer, Copy order ID,
// Delete order (also from the drawer).
// Data: get_orders + get_users (company names), filtered and paged in the
// browser (GAP-O07). Export = CSV of the rows that match (GAP-O10).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Pagination from '@/shared/components/Pagination/Pagination'
import Panel from '@/shared/components/Panel/Panel'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { usePagination } from '@/shared/hooks/usePagination'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { CardEmpty } from '../components/AdminCard'
import OrderTable from '../components/OrderTable'
import OrderFilters from '../components/OrderFilters'
import OrderDrawer from '../components/OrderDrawer'
import DeleteOrderDialog from '../components/DeleteOrderDialog'
import { DEFAULT_FILTERS, ORDER_TABS, PAGE_SIZE, activeFilterCount, countByStatus, filterOrders } from '../orders.utils'
import { ADMIN_ROUTES } from '../admin.routes'
import { getOrders } from '../admin.api'
import { useOrderText } from '../useOrderText'

function TableSkeleton() {
  return (
    <div className="omni-admin-companies__skeleton" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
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

function AdminOrdersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const text = useOrderText()
  const { data, loading, error, reload } = useApiData(getOrders)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  // Order ids – deleting from the drawer keeps the drawer underneath
  const [viewingId, setViewingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const orders = data ?? []
  const counts = countByStatus(orders)
  const rows = filterOrders(orders, { query, status: tab, filters })
  const pager = usePagination(rows, pageSize, [tab, query, filters, pageSize])
  const viewing = viewingId !== null && orders.find((order) => order.id === viewingId)
  const deleting = deletingId !== null && orders.find((order) => order.id === deletingId)
  const hasOrders = orders.length > 0
  const filtered = tab !== 'all' || query.trim() !== '' || activeFilterCount(filters) > 0

  const clearFilters = () => {
    setTab('all')
    setQuery('')
    setFilters(DEFAULT_FILTERS)
  }

  const copyId = async (order) => {
    try {
      await navigator.clipboard.writeText(order.code)
      toast(t('admin.orders.copied', { code: order.code }))
    } catch {
      toast(t('admin.orders.copyFailed'), { tone: 'danger' })
    }
  }

  const afterDelete = (order) => {
    setDeletingId(null)
    setViewingId(null)
    reload()
    toast(t('admin.orders.deleted.title'), { description: t('admin.orders.deleted.text', { code: order.code }) })
  }

  const exportCsv = () => {
    const header = ['order', 'company', 'email', 'plan', 'amount', 'method', 'status', 'date'].map((key) => t(`admin.orders.csv.${key}`))
    const lines = rows.map((order) => [
      order.code,
      text.company(order),
      order.company?.email ?? '',
      order.plan?.title ?? '',
      order.amount,
      text.method(order.method),
      t(`admin.orders.status.${order.status}`),
      order.createdAt ?? '',
    ])
    downloadFile('orders.csv', toCsv([header, ...lines]))
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.orders.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.orders.loading')}
          </p>
          <TableSkeleton />
        </Panel>
      )
    }

    if (!hasOrders) {
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <CardEmpty large icon="file-text" title={t('admin.orders.empty.title')} text={t('admin.orders.empty.text')} />
        </Panel>
      )
    }

    return (
      <Panel className="omni-admin-card omni-admin-companies">
        <div className="omni-admin-companies__toolbar">
          <SegmentedTabs
            label={t('admin.orders.tabs.label')}
            value={tab}
            items={ORDER_TABS.map((id) => ({ value: id, label: t(`admin.orders.tabs.${id}`), count: counts[id] }))}
            onChange={setTab}
          />
          <div className="omni-admin-companies__filters">
            <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.orders.search')} className="omni-admin-companies__search" />
            <OrderFilters value={filters} onApply={setFilters} />
          </div>
        </div>

        {error && <p className="omni-admin-companies__refresh-error">{t('admin.orders.refreshError')}</p>}

        {rows.length === 0 ? (
          <CardEmpty
            large
            icon="search"
            title={query.trim() ? t('admin.orders.noResults.title', { query: query.trim() }) : t('admin.orders.noResults.titleFilters')}
            text={t('admin.orders.noResults.text')}
          >
            {filtered && (
              <Button size="sm" onClick={clearFilters}>
                {t('admin.orders.noResults.clear')}
              </Button>
            )}
          </CardEmpty>
        ) : (
          <>
            <OrderTable rows={pager.rows} onView={(order) => setViewingId(order.id)} onCopy={copyId} onDelete={(order) => setDeletingId(order.id)} />
            <Pagination
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
              label={t('admin.orders.pages')}
              summary={t('admin.orders.showing', { from: pager.from, to: pager.to, count: rows.length })}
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
        breadcrumb={[{ label: t('sidebar.nav.billing'), to: ADMIN_ROUTES.plans }, { label: t('admin.orders.title') }]}
        title={t('admin.orders.title')}
        subtitle={t('admin.orders.subtitle')}
        actions={
          hasOrders && (
            <Button size="lg" icon="download" onClick={exportCsv} disabled={rows.length === 0}>
              {t('admin.orders.export')}
            </Button>
          )
        }
      />

      {content()}

      {viewing && <OrderDrawer order={viewing} onDelete={() => setDeletingId(viewing.id)} onClose={() => setViewingId(null)} />}
      {deleting && <DeleteOrderDialog order={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminOrdersPage
