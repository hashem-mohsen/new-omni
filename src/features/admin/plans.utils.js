// =============================================================
// Plans – one shape for the list cards, the form and the preview
// -------------------------------------------------------------
//   fromApi(plan)        get_plans row → form values (+ id)
//   toPayload(values)    form values → add_plan / update_plan_data body
//   validatePlan(values) → { field: errorKey } (empty = valid)
//   planFeatures(values) → the card's sections [{ id, items: [{ id, on, count? }] }]
//   formatPrice(value, locale) → "SAR 1,899" · "SAR 19.99" (Saudi riyal)
// Decisions: a switched-off limit is sent as "" (GAP-P02/P03); prices are
// sent exactly as typed (GAP-P04); Trial has no prices (GAP-P06); a new plan
// starts with every switch off (GAP-P08). The QR add-on has no field of its
// own: it is on while any of its three options is (GAP-P01).
// =============================================================

export const PLAN_CURRENCY = 'SAR'

export const EMPTY_PLAN = {
  title: '',
  description: '',
  isTrial: false,
  price: '',
  priceStrike: '',
  duration: '30',
  contactLimitOn: false,
  contactLimit: '',
  allowTag: false,
  allowNote: false,
  allowChatbot: false,
  allowApi: false,
  allowWaForms: false,
  qrOn: false,
  qrAccountsOn: false,
  qrAccounts: '',
  restApiQr: false,
  waWarmer: false,
  instagram: false,
  telegram: false,
}

const text = (value) => (value === null || value === undefined ? '' : String(value))
const flag = (value) => value === true || Number(value) === 1
const positive = (value) => Number(value) > 0

export function fromApi(plan) {
  const qrAccountsOn = positive(plan.qr_account)
  const restApiQr = flag(plan.rest_api_qr)
  const waWarmer = flag(plan.wa_warmer)
  return {
    id: plan.id,
    title: text(plan.title),
    description: text(plan.short_description),
    isTrial: flag(plan.is_trial),
    price: text(plan.price),
    priceStrike: text(plan.price_strike),
    duration: text(plan.plan_duration_in_days),
    contactLimitOn: positive(plan.contact_limit),
    contactLimit: positive(plan.contact_limit) ? text(plan.contact_limit) : '',
    allowTag: flag(plan.allow_tag),
    allowNote: flag(plan.allow_note),
    allowChatbot: flag(plan.allow_chatbot),
    allowApi: flag(plan.allow_api),
    allowWaForms: flag(plan.allow_wa_forms),
    qrOn: qrAccountsOn || restApiQr || waWarmer,
    qrAccountsOn,
    qrAccounts: qrAccountsOn ? text(plan.qr_account) : '',
    restApiQr,
    waWarmer,
    instagram: flag(plan.instagram_inbox),
    telegram: flag(plan.telegram_inbox),
  }
}

export function toPayload(values) {
  const qr = values.qrOn
  const payload = {
    title: values.title.trim(),
    short_description: values.description.trim(),
    is_trial: values.isTrial,
    // Trial has no prices in the form – it is free
    price: values.isTrial ? '0' : values.price.trim(),
    price_strike: values.isTrial ? '' : values.priceStrike.trim(),
    plan_duration_in_days: values.duration.trim(),
    contact_limit: values.contactLimitOn ? values.contactLimit.trim() : '',
    allow_tag: values.allowTag,
    allow_note: values.allowNote,
    allow_chatbot: values.allowChatbot,
    allow_api: values.allowApi,
    allow_wa_forms: values.allowWaForms,
    qr_account: qr && values.qrAccountsOn ? values.qrAccounts.trim() : '',
    rest_api_qr: qr && values.restApiQr,
    wa_warmer: qr && values.waWarmer,
    instagram_inbox: values.instagram,
    telegram_inbox: values.telegram,
  }
  return values.id === undefined ? payload : { id: values.id, ...payload }
}

const isNumber = (value) => value.trim() !== '' && Number.isFinite(Number(value))
const isWhole = (value) => /^\d+$/.test(value.trim()) && Number(value) >= 1

// Field order = the order on the page (the first error is focused)
export function validatePlan(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'titleRequired'
  if (!values.isTrial) {
    if (!isNumber(values.price) || Number(values.price) < 0) errors.price = 'priceRequired'
    else if (values.priceStrike.trim() && (!isNumber(values.priceStrike) || Number(values.priceStrike) <= Number(values.price))) {
      errors.priceStrike = 'priceStrikeHigher'
    }
  }
  if (!isWhole(values.duration)) errors.duration = 'durationRequired'
  if (values.contactLimitOn && !isWhole(values.contactLimit)) errors.contactLimit = 'contactLimitRequired'
  if (values.qrOn && values.qrAccountsOn && !isWhole(values.qrAccounts)) errors.qrAccounts = 'qrAccountsRequired'
  return errors
}

// Card sections (Figma "Plans — Default"); `count` = the badge on the end side
export function planFeatures(values) {
  const qr = values.qrOn
  return [
    {
      id: 'core',
      items: [
        { id: 'contactLimit', on: values.contactLimitOn, count: values.contactLimitOn ? values.contactLimit : null },
        { id: 'chatTags', on: values.allowTag },
        { id: 'chatNotes', on: values.allowNote },
        { id: 'chatbot', on: values.allowChatbot },
        { id: 'cloudApi', on: values.allowApi },
        { id: 'waForms', on: values.allowWaForms },
      ],
    },
    {
      id: 'qr',
      items: [
        { id: 'qrAccounts', on: qr && values.qrAccountsOn, count: qr && values.qrAccountsOn ? values.qrAccounts : null },
        { id: 'qrApi', on: qr && values.restApiQr },
        { id: 'waWarmer', on: qr && values.waWarmer },
      ],
    },
    { id: 'instagram', items: [{ id: 'instagramInbox', on: values.instagram }] },
    { id: 'telegram', items: [{ id: 'telegramInbox', on: values.telegram }] },
  ]
}

// Preview list (Figma "New plan" side card): one line per feature / add-on
export function previewFeatures(values) {
  return [
    { id: 'contactLimit', on: values.contactLimitOn },
    { id: 'chatTags', on: values.allowTag },
    { id: 'chatNotes', on: values.allowNote },
    { id: 'chatbot', on: values.allowChatbot },
    { id: 'cloudApi', on: values.allowApi },
    { id: 'waForms', on: values.allowWaForms },
    { id: 'qrAddon', on: values.qrOn },
    { id: 'instagramInbox', on: values.instagram },
    { id: 'telegramInbox', on: values.telegram },
  ]
}

// Prices are in Saudi riyals: whole amounts without decimals ("SAR 1,899"),
// otherwise two ("SAR 19.99")
export function formatPrice(value, locale) {
  const amount = Number(value) || 0
  const digits = Number.isInteger(amount) ? 0 : 2
  return new Intl.NumberFormat(locale, { style: 'currency', currency: PLAN_CURRENCY, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount)
}
