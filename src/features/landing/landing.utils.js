// =============================================================
// Landing page – plans from /api/omni_auth/plans → pricing cards
// Prices always show in Saudi riyals (SAR), whatever currency the API names.
// =============================================================

export const PLAN_CURRENCY = 'SAR'

const amount = (value) => Number(value) || 0
const formatNumber = (value) => amount(value).toLocaleString('en-US', { maximumFractionDigits: 2 })

// 3 plans → light · featured (middle, navy) · bordered – the Figma
// staircase. Any other count → no featured card (LP-01).
function variantFor(index, count) {
  if (count !== 3) return 'essentials'
  return ['essentials', 'growth', 'enterprise'][index]
}

// "Free for 10 days" · "per year" · "per month" · "for 90 days" (LP-04)
function periodNote(plan) {
  const days = amount(plan.days)
  if (plan.trial) return days ? `Free for ${days} day${days === 1 ? '' : 's'}` : 'Free trial'
  if (days === 365) return 'per year'
  if (days === 30) return 'per month'
  return days ? `for ${days} day${days === 1 ? '' : 's'}` : ''
}

export function toPlanCards(plans) {
  return plans.map((plan, index) => {
    const variant = variantFor(index, plans.length)
    const price = amount(plan.price)
    const strike = amount(plan.price_strike)
    return {
      id: plan.id,
      variant,
      title: plan.title ?? '',
      badge: plan.trial ? 'Free trial' : variant === 'growth' ? 'Most popular' : null,
      free: price === 0,
      price: formatNumber(price),
      strike: strike > price ? formatNumber(strike) : null,
      note: periodNote(plan),
      description: plan.description ?? '',
      cta: plan.trial ? 'Start free trial' : 'Get started',
      features: Array.isArray(plan.features) ? plan.features.filter(Boolean) : [],
    }
  })
}
