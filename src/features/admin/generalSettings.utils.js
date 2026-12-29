// =============================================================
// Settings › General – helpers
//   META_MAX                     meta description limit (160 characters)
//   CURRENCY_CODES               fixed list for the Currency code select (GAP-G06)
//   currencyOptions(saved)       Select options – the saved code is added if missing
//   currencySymbol(code)         "EUR" → "€" (Intl narrow symbol, falls back to the code)
//   toForm(settings)             get_web_public object → form values
//   toFields(values, logo)       form values → update_web_config fields (GAP-G08)
//   generalErrors(values)        { field: errorKey } – empty when valid (GAP-G05)
// =============================================================

export const META_MAX = 160

export const CURRENCY_CODES = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'EGP', 'KWD', 'QAR', 'BHD', 'OMR', 'JOD', 'TRY', 'INR', 'PKR', 'NGN', 'BRL', 'IDR', 'MYR']

export function currencyOptions(saved) {
  const codes = saved && !CURRENCY_CODES.includes(saved) ? [saved, ...CURRENCY_CODES] : CURRENCY_CODES
  return codes.map((code) => ({ value: code, label: code }))
}

export function currencySymbol(code) {
  try {
    const parts = new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0)
    return parts.find((part) => part.type === 'currency')?.value ?? code
  } catch {
    return code
  }
}

const text = (value) => (value === null || value === undefined ? '' : String(value))
const on = (value) => String(value) === '1' || value === true

export function toForm(settings) {
  return {
    appName: text(settings.app_name),
    isCustomHome: on(settings.is_custom_home),
    customHome: text(settings.custom_home),
    loginHeaderFooter: on(settings.login_header_footer),
    metaDescription: text(settings.meta_description),
    currencyCode: text(settings.currency_code) || 'USD',
    currencySymbol: text(settings.currency_symbol),
    exchangeRate: text(settings.exchange_rate),
    homeTutorial: text(settings.home_page_tutorial),
    chatbotTutorial: text(settings.chatbot_screen_tutorial),
    broadcastTutorial: text(settings.broadcast_screen_tutorial),
  }
}

// The URL is sent even while the toggle is off, so it is kept (GAP-G07)
export function toFields(values, logo) {
  return {
    app_name: values.appName.trim(),
    custom_home: values.customHome.trim(),
    is_custom_home: values.isCustomHome ? 1 : 0,
    meta_description: values.metaDescription.trim(),
    logo: logo ?? '',
    currency_code: values.currencyCode,
    currency_symbol: values.currencySymbol.trim(),
    exchange_rate: values.exchangeRate.trim(),
    home_page_tutorial: values.homeTutorial.trim(),
    chatbot_screen_tutorial: values.chatbotTutorial.trim(),
    broadcast_screen_tutorial: values.broadcastTutorial.trim(),
    login_header_footer: values.loginHeaderFooter ? 1 : 0,
  }
}

function isHttpsUrl(value) {
  if (!/^https:\/\//i.test(value)) return false
  try {
    return Boolean(new URL(value).hostname.includes('.'))
  } catch {
    return false
  }
}

export function generalErrors(values) {
  const errors = {}
  if (!values.appName.trim()) errors.appName = 'nameRequired'
  if (values.isCustomHome && !isHttpsUrl(values.customHome.trim())) errors.customHome = 'urlInvalid'
  if (values.metaDescription.length > META_MAX) errors.metaDescription = 'metaLength'
  const rate = values.exchangeRate.trim()
  if (!rate || !Number.isFinite(Number(rate)) || Number(rate) <= 0) errors.exchangeRate = 'rateInvalid'
  return errors
}
