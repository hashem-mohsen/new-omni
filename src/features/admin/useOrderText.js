// =============================================================
// useOrderText – how an order's values read on the Orders page
//   const text = useOrderText()
//   text.method('stripe') → "Stripe" (unknown gateways: what the API sent, GAP-O06)
//   text.date(iso) → "13 Dec 2026" · text.time(iso) → "3:29 PM"
//   text.amount(499) → "SAR 499" · text.company(order) → name | "Deleted company"
// =============================================================
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'
import { useExpiryDate } from './useExpiryDate'
import { formatPrice } from './plans.utils'

export function useOrderText() {
  const { t } = useTranslation()
  const format = useFormat()
  const day = useExpiryDate()
  return {
    // Unknown gateways show what the API sent (GAP-O06)
    method: (id) => t(`admin.orders.methods.${id || 'unknown'}`, { defaultValue: id ? id.toUpperCase() : '—' }),
    date: (iso) => (iso ? day(iso) : '—'),
    time: (iso) => (iso ? format.time(iso) : ''),
    amount: (value) => formatPrice(value, format.locale),
    company: (order) => order.company?.name ?? t('admin.orders.deletedCompany'),
  }
}
