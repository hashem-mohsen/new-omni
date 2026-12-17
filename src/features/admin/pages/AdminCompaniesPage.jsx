// =============================================================
// Admin Companies – /admin/companies (Figma "Companies · List")
//   <TopBar /> Admin / Companies + Export
//   card: [All 13 | On a plan 8 | No plan 5]   [search] [All plans ⌄]
//         table · "Showing 1–8 of 13 companies" + pagination (25 a page)
// States: loading (skeleton rows), error (retry), no companies, no results
// (+ Clear search). Edit = drawer; ⋯ = Log in as company / Delete company.
// Data: get_users + get_plans, filtered and paged in the browser (GAP-C10/C12).
// Export = CSV of the rows that match the filters (GAP-C11).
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
import Select from '@/shared/components/Select/Select'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { usePagination } from '@/shared/hooks/usePagination'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { CardEmpty } from '../components/AdminCard'
import CompanyTable from '../components/CompanyTable'
import EditCompanyDrawer from '../components/EditCompanyDrawer'
import { DeleteCompanyDialog, LoginAsCompanyDialog } from '../components/CompanyDialogs'
import { COMPANY_TABS, PAGE_SIZE, countByTab, filterCompanies } from '../companies.utils'
import { ADMIN_ROUTES } from '../admin.routes'
import { getCompanies } from '../admin.api'
import { useExpiryDate } from '../useExpiryDate'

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

function AdminCompaniesPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const expiry = useExpiryDate()
  const { data, loading, error, reload } = useApiData(getCompanies)
  const [tab, setTab] = useState('all')
  const [planId, setPlanId] = useState('all')
  const [query, setQuery] = useState('')
  // { type: 'edit' | 'login' | 'delete', uid }
  const [dialog, setDialog] = useState(null)

  const companies = data?.companies ?? []
  const plans = data?.plans ?? []
  const counts = countByTab(companies)
  const rows = filterCompanies(companies, { tab, planId, query })
  const pager = usePagination(rows, PAGE_SIZE, [tab, planId, query])
  // Always the latest row (it changes after a reload)
  const current = dialog && companies.find((company) => company.uid === dialog.uid)
  const open = (type) => (company) => setDialog({ type, uid: company.uid })
  const close = () => setDialog(null)

  const clearFilters = () => {
    setQuery('')
    setTab('all')
    setPlanId('all')
  }

  const exportCsv = () => {
    const header = ['company', 'email', 'mobile', 'plan', 'expires', 'timezone'].map((key) => t(`admin.companies.csv.${key}`))
    const lines = rows.map((company) => [
      company.name,
      company.email,
      company.mobile,
      company.plan?.title ?? t('admin.companies.noPlan'),
      company.plan ? expiry(company.planExpire) : '',
      company.timezone,
    ])
    downloadFile('companies.csv', toCsv([header, ...lines]))
  }

  const afterDelete = (company) => {
    close()
    reload()
    toast(t('admin.companies.deleted.title'), { description: t('admin.companies.deleted.text', { name: company.name }) })
  }

  const hasCompanies = companies.length > 0

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.companies.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.companies.loading')}
          </p>
          <TableSkeleton />
        </Panel>
      )
    }

    if (!hasCompanies) {
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <CardEmpty large icon="companies" title={t('admin.companies.empty.title')} text={t('admin.companies.empty.text')} />
        </Panel>
      )
    }

    return (
      <Panel className="omni-admin-card omni-admin-companies">
        <div className="omni-admin-companies__toolbar">
          <SegmentedTabs
            label={t('admin.companies.tabs.label')}
            value={tab}
            items={COMPANY_TABS.map((id) => ({ value: id, label: t(`admin.companies.tabs.${id}`), count: counts[id] }))}
            onChange={setTab}
          />
          <div className="omni-admin-companies__filters">
            <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.companies.search')} className="omni-admin-companies__search" />
            <Select
              label={t('admin.companies.planFilter')}
              value={planId}
              options={[{ value: 'all', label: t('admin.companies.allPlans') }, ...plans.map((plan) => ({ value: plan.id, label: plan.title }))]}
              onChange={setPlanId}
              size="sm"
              align="end"
              className="omni-admin-companies__plan"
            />
          </div>
        </div>

        {error && <p className="omni-admin-companies__refresh-error">{t('admin.companies.refreshError')}</p>}

        {rows.length === 0 ? (
          <CardEmpty
            large
            icon="search"
            title={query.trim() ? t('admin.companies.noResults.title', { query: query.trim() }) : t('admin.companies.noResults.titleFilters')}
            text={t('admin.companies.noResults.text')}
          >
            <Button size="sm" onClick={clearFilters}>
              {t('admin.companies.noResults.clear')}
            </Button>
          </CardEmpty>
        ) : (
          <>
            <CompanyTable rows={pager.rows} onEdit={open('edit')} onLogin={open('login')} onDelete={open('delete')} />
            <Pagination
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
              label={t('admin.companies.pages')}
              summary={t('admin.companies.showing', { from: pager.from, to: pager.to, count: rows.length })}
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
        breadcrumb={[{ label: t('admin.companies.title') }]}
        title={t('admin.companies.title')}
        subtitle={t('admin.companies.subtitle')}
        actions={
          hasCompanies && (
            <Button icon="download" onClick={exportCsv} disabled={rows.length === 0}>
              {t('admin.companies.export')}
            </Button>
          )
        }
      />

      {content()}

      {current && dialog.type === 'edit' && <EditCompanyDrawer company={current} plans={plans} refreshing={loading} onClose={close} onChanged={reload} />}
      {current && dialog.type === 'login' && <LoginAsCompanyDialog company={current} onClose={close} />}
      {current && dialog.type === 'delete' && <DeleteCompanyDialog company={current} onDeleted={afterDelete} onClose={close} />}
    </div>
  )
}

export default AdminCompaniesPage
