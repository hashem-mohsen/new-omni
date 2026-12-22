// =============================================================
// <Pagination /> – the one page navigation used everywhere (decision P-04)
// -------------------------------------------------------------
// Figma "Lead Sources" footer:
//   Showing 1–6 of 8 results                ‹ Previous  [1]  2  Next ›
//   <Pagination page={page} pageCount={pageCount} onChange={setPage}
//               label="Advertisement pages" summary="Showing 1–6 of 8 results" />
// `page` is 1-based. Long ranges collapse: 1 … 4 [5] 6 … 21.
// `summary` (optional) sits on the start side and is shown even when there is
// only one page – so a table footer can always be a <Pagination />; the
// controls appear once there are 2+ pages.
// Pair it with usePagination() (shared/hooks) for client-side paging.
// Optional "Rows per page [25 ⌄]" before the controls (Figma "Orders"):
//   pageSize={size} onPageSizeChange={setSize}  (pageSizes default 10/25/50/100)
// With it the controls are the compact Figma "Orders" ones: ‹ › icon buttons,
// always shown (disabled on the first / last page), no page numbers.
// Without onPageSizeChange nothing changes for the other pages.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Select from '@/shared/components/Select/Select'
import './Pagination.scss'

// [1, '…', 4, 5, 6, '…', 21] – first, last and a window around the current page
function pageItems(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  const start = Math.max(2, Math.min(page - 1, count - 4))
  const end = Math.min(count - 1, start + 2)
  return [1, ...(start > 2 ? ['…'] : []), ...Array.from({ length: end - start + 1 }, (_, i) => start + i), ...(end < count - 1 ? ['…'] : []), count]
}

const PAGE_SIZES = [10, 25, 50, 100]

function Pagination({ page, pageCount, onChange, label, summary, pageSize, pageSizes = PAGE_SIZES, onPageSizeChange, className = '' }) {
  const { t } = useTranslation()
  const hasPages = pageCount > 1
  if (!hasPages && !summary && !onPageSizeChange) return null

  const go = (target) => onChange(Math.min(pageCount, Math.max(1, target)))

  return (
    <nav className={`omni-pagination ${className}`} aria-label={label}>
      {summary && (
        <span className="omni-pagination__summary" aria-live="polite">
          {summary}
        </span>
      )}

      {onPageSizeChange && (
        <span className="omni-pagination__size">
          <span aria-hidden="true">{t('common.pagination.rowsPerPage')}</span>
          <Select
            label={t('common.pagination.rowsPerPage')}
            size="sm"
            align="end"
            value={pageSize}
            options={pageSizes.map((size) => ({ value: size, label: String(size) }))}
            onChange={onPageSizeChange}
            className="omni-pagination__size-select"
          />
        </span>
      )}

      {onPageSizeChange && (
        <span className="omni-pagination__controls omni-pagination__controls--compact">
          <button
            type="button"
            className="omni-pagination__arrow"
            aria-label={t('common.pagination.previous')}
            title={t('common.pagination.previous')}
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          >
            <Icon name="chevron-left" size={14} flipRtl />
          </button>
          <button
            type="button"
            className="omni-pagination__arrow"
            aria-label={t('common.pagination.next')}
            title={t('common.pagination.next')}
            disabled={page >= pageCount}
            onClick={() => go(page + 1)}
          >
            <Icon name="chevron-right" size={14} flipRtl />
          </button>
        </span>
      )}

      {hasPages && !onPageSizeChange && (
        <span className="omni-pagination__controls">
          <button type="button" className="omni-pagination__step" disabled={page <= 1} onClick={() => go(page - 1)}>
            <Icon name="chevron-left" size={12} flipRtl />
            {t('common.pagination.previous')}
          </button>

          {pageItems(page, pageCount).map((item, index) =>
            item === '…' ? (
              <span key={`gap-${index}`} className="omni-pagination__gap" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className="omni-pagination__page"
                aria-label={t('common.pagination.page', { page: item })}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => go(item)}
              >
                {item}
              </button>
            ),
          )}

          <button type="button" className="omni-pagination__step" disabled={page >= pageCount} onClick={() => go(page + 1)}>
            {t('common.pagination.next')}
            <Icon name="chevron-right" size={12} flipRtl />
          </button>
        </span>
      )}
    </nav>
  )
}

export default Pagination
