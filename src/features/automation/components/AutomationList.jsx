// =============================================================
// <AutomationList /> – the list card shared by Flows, Chatbots and Comment to DM
//   toolbar: status tabs (counts) | search · filter select
//   table (DataTable) + footer ("Showing 1–10 of 14 flows" · pages)
// 10 rows per page (decision P-02 / GAP-02).
// =============================================================
import { useTranslation } from 'react-i18next'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import DataTable from '@/shared/components/DataTable/DataTable'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import { AutomationNoResults } from './AutomationParts'

function AutomationList({ label, unit, tabs, tab, onTab, query, onQuery, searchPlaceholder, filter, columns, rows, total, minWidth = 900 }) {
  const { t } = useTranslation()
  const pager = usePagination(rows, 10, [tab, query, filter.value])
  const searching = query.trim().length > 0

  const summary =
    searching || !rows.length
      ? t('automation.results', { count: rows.length })
      : pager.pageCount > 1
        ? t('automation.showingRange', { from: pager.from, to: pager.to, total, unit })
        : t('automation.showing', { shown: rows.length, total, unit })

  return (
    <>
      <div className="omni-automation__toolbar">
        <SegmentedTabs label={t('automation.filterByStatus')} value={tab} onChange={onTab} items={tabs} />
        <div className="omni-automation__search">
          <SearchInput value={query} onChange={onQuery} placeholder={searchPlaceholder} />
          <Select label={filter.label} value={filter.value} onChange={filter.onChange} align="end" menuSize="lg" options={filter.options} />
        </div>
      </div>

      <DataTable
        label={label}
        columns={columns}
        rows={pager.rows}
        rowKey={(row) => row.id}
        minWidth={minWidth}
        className="omni-automation-table"
        empty={searching ? <AutomationNoResults query={query.trim()} onClear={() => onQuery('')} /> : t('automation.emptyFiltered')}
      />

      <Pagination
        className="omni-automation__footer"
        page={pager.page}
        pageCount={pager.pageCount}
        onChange={pager.setPage}
        label={t('automation.pages', { unit })}
        summary={summary}
      />
    </>
  )
}

export default AutomationList
