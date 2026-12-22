// =============================================================
// Orders – filters for the Orders page (all in the browser, GAP-O07)
//   PAYMENT_METHODS        the gateways the Filters menu lists (payment_mode, lower case)
//   DATE_RANGES            'all' | '7' | '30' | '90' (days back from now)
//   DEFAULT_FILTERS        { methods: [], range: 'all' }
//   activeFilterCount(f)   → number shown on the Filters button
//   ORDER_TABS             'all' | 'paid' | 'pending' (status tabs above the table)
//   countByStatus(orders)  → { all, paid, pending }
//   filterOrders(orders, { query, status, filters, now })
// `query` matches the company name / email and the order ID ("ORD-21", "21").
// =============================================================

export const ORDER_TABS = ['all', 'paid', 'pending']

export function countByStatus(orders) {
  return {
    all: orders.length,
    paid: orders.filter((order) => order.status === 'paid').length,
    pending: orders.filter((order) => order.status === 'pending').length,
  }
}

export const PAYMENT_METHODS = ['stripe', 'mercadopago', 'paypal', 'razorpay', 'paystack', 'offline']
export const DATE_RANGES = ['all', '7', '30', '90']
export const DEFAULT_FILTERS = { methods: [], range: 'all' }
export const PAGE_SIZE = 25

const DAY = 24 * 60 * 60 * 1000

export function activeFilterCount(filters) {
  return filters.methods.length + (filters.range === 'all' ? 0 : 1)
}

export function filterOrders(orders, { query = '', status = 'all', filters = DEFAULT_FILTERS, now = Date.now() } = {}) {
  const text = query.trim().toLowerCase()
  const since = filters.range === 'all' ? null : now - Number(filters.range) * DAY

  return orders.filter((order) => {
    if (status !== 'all' && order.status !== status) return false
    if (filters.methods.length && !filters.methods.includes(order.method)) return false
    if (since !== null && (!order.createdAt || new Date(order.createdAt).getTime() < since)) return false
    if (!text) return true
    return (
      order.code.toLowerCase().includes(text) ||
      String(order.id) === text ||
      (order.company?.name ?? '').toLowerCase().includes(text) ||
      (order.company?.email ?? '').toLowerCase().includes(text)
    )
  })
}
