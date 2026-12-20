// =============================================================
// <OrderFilters value={filters} onApply={setFilters} /> (Figma "Orders — Filters open")
//   [≡ Filters (2)] → panel on the end side:
//     Payment method  ☐ Stripe ☐ MercadoPago ☐ PayPal ☐ Razorpay ☐ Paystack ☐ Offline payment
//     Date            [All time ⌄]   (Last 7 / 30 / 90 days)
//                                          Reset · [Apply]
// Choices are kept in the panel until Apply; Reset goes back to the defaults
// and applies them. Closes on Apply, outside click or Esc (shared usePopover).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Checkbox from '@/shared/components/Checkbox/Checkbox'
import Icon from '@/shared/components/Icon/Icon'
import Select from '@/shared/components/Select/Select'
import { usePopover } from '@/shared/hooks/usePopover'
import { useOrderText } from '../useOrderText'
import { DATE_RANGES, DEFAULT_FILTERS, PAYMENT_METHODS, activeFilterCount } from '../orders.utils'

function OrderFilters({ value, onApply }) {
  const { t } = useTranslation()
  const text = useOrderText()
  const { open, setOpen, close, rootRef, triggerRef } = usePopover({ focusSelector: 'input' })
  const [draft, setDraft] = useState(value)
  const count = activeFilterCount(value)

  const toggleOpen = () => {
    if (!open) setDraft(value)
    setOpen(!open)
  }

  const toggleMethod = (method, on) =>
    setDraft((current) => ({ ...current, methods: on ? [...current.methods, method] : current.methods.filter((item) => item !== method) }))

  const apply = (filters) => {
    onApply(filters)
    close()
  }

  return (
    <div className="omni-admin-filters" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`omni-admin-filters__trigger ${open || count ? 'is-active' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={toggleOpen}
      >
        <Icon name="filter" size={15} />
        {t('admin.orders.filters.button')}
        {count > 0 && <span className="omni-admin-filters__count">{count}</span>}
      </button>

      {open && (
        <div className="omni-admin-filters__panel" role="dialog" aria-label={t('admin.orders.filters.button')}>
          <fieldset className="omni-admin-filters__group">
            <legend className="omni-admin-filters__label">{t('admin.orders.filters.method')}</legend>
            {PAYMENT_METHODS.map((method) => (
              <Checkbox key={method} checked={draft.methods.includes(method)} onChange={(on) => toggleMethod(method, on)} label={text.method(method)} />
            ))}
          </fieldset>

          <div className="omni-admin-filters__group">
            <span className="omni-admin-filters__label">{t('admin.orders.filters.date')}</span>
            <Select
              label={t('admin.orders.filters.date')}
              size="sm"
              value={draft.range}
              options={DATE_RANGES.map((range) => ({ value: range, label: t(`admin.orders.filters.ranges.${range}`) }))}
              onChange={(range) => setDraft((current) => ({ ...current, range }))}
              className="omni-admin-filters__select"
            />
          </div>

          <footer className="omni-admin-filters__footer">
            <Button variant="ghost" size="sm" onClick={() => apply(DEFAULT_FILTERS)}>
              {t('admin.orders.filters.reset')}
            </Button>
            <Button variant="primary" size="sm" onClick={() => apply(draft)}>
              {t('admin.orders.filters.apply')}
            </Button>
          </footer>
        </div>
      )}
    </div>
  )
}

export default OrderFilters
