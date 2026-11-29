// =============================================================
// usePagination – client-side paging for a list (pairs with <Pagination />)
// -------------------------------------------------------------
//   const pager = usePagination(rows, 10, [tab, query])
//   pager.rows      the rows of the current page
//   pager.page / pager.pageCount / pager.setPage
//   pager.from / pager.to   1-based range shown ("Showing 1–10 of …")
// `resetOn` – values that send the list back to page 1 when they change
// (filters, search). The page is also kept inside the range when rows shrink.
// For server paging later, keep the same <Pagination /> and pass the API's
// page count instead (decision P-03).
// =============================================================
import { useState } from 'react'

export function usePagination(rows, pageSize, resetOn = []) {
  const key = JSON.stringify(resetOn)
  const [state, setState] = useState({ page: 1, key })
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const page = Math.min(state.key === key ? state.page : 1, pageCount)
  const start = (page - 1) * pageSize
  const pageRows = rows.slice(start, start + pageSize)

  return {
    rows: pageRows,
    page,
    pageCount,
    setPage: (next) => setState({ page: next, key }),
    from: pageRows.length ? start + 1 : 0,
    to: start + pageRows.length,
  }
}
