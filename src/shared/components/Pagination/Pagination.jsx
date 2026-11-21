// =============================================================
// <Pagination /> – page navigation
// -------------------------------------------------------------
// Full (Figma accounts grid): "2 of 21  ‹ 1 [2] 3 4 … 21 ›  [__ / page]"
//   <Pagination page={2} pageCount={21} onChange={setPage} label="Accounts pages" />
// Compact (Figma customer list): "1–8 of 1,204  ‹ ›"
//   <Pagination variant="compact" page={1} pageCount={151} onChange={setPage}
//               summary="1–8 of 1,204" label="Customer pages" />
// `page` is 1-based. Renders nothing when there is only one page.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import './Pagination.scss'

// [1, 2, 3, 4, '…', 21] – first, last and a window around the current page
function pageItems(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  const start = Math.max(1, Math.min(page - 1, count - 4))
  const end = Math.min(count, start + 3)
  const items = []
  if (start > 1) items.push(1, ...(start > 2 ? ['…'] : []))
  for (let n = start; n <= end; n += 1) items.push(n)
  if (end < count) items.push(...(end < count - 1 ? ['…'] : []), count)
  return items
}

function Pagination({ page, pageCount, onChange, label, summary, variant = 'full', className = '' }) {
  const { t } = useTranslation()
  const [jump, setJump] = useState('')
  if (pageCount <= 1) return null

  const go = (target) => onChange(Math.min(pageCount, Math.max(1, target)))

  const submitJump = (event) => {
    event.preventDefault()
    const target = Number.parseInt(jump, 10)
    if (Number.isFinite(target)) go(target)
    setJump('')
  }

  return (
    <nav className={`omni-pagination omni-pagination--${variant} ${className}`} aria-label={label}>
      <span className="omni-pagination__summary" aria-live="polite">
        {summary ?? t('common.pagination.summary', { page, count: pageCount })}
      </span>

      <Button
        size="sm"
        icon="chevron-left"
        iconOnly
        label={t('common.pagination.previous')}
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      />

      {variant === 'full' &&
        pageItems(page, pageCount).map((item, index) =>
          item === '…' ? (
            <span key={`gap-${index}`} className="omni-pagination__gap" aria-hidden="true">
              …
            </span>
          ) : (
            <Button
              key={item}
              size="sm"
              variant={item === page ? 'primary' : 'secondary'}
              className="omni-pagination__page"
              aria-label={t('common.pagination.page', { page: item })}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => go(item)}
            >
              {item}
            </Button>
          ),
        )}

      <Button
        size="sm"
        icon="chevron-right"
        iconOnly
        label={t('common.pagination.next')}
        disabled={page >= pageCount}
        onClick={() => go(page + 1)}
      />

      {variant === 'full' && (
        <form className="omni-pagination__jump" onSubmit={submitJump}>
          <input
            type="number"
            min={1}
            max={pageCount}
            value={jump}
            placeholder="____"
            aria-label={t('common.pagination.goTo')}
            onChange={(event) => setJump(event.target.value)}
          />
          <span aria-hidden="true">{t('common.pagination.perPage')}</span>
        </form>
      )}
    </nav>
  )
}

export default Pagination
