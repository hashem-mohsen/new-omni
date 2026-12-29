// =============================================================
// Settings › Languages – helpers
//   toLanguage(file, defaultCode)   "Lang-Arabic.json" → { code: "Lang-Arabic",
//                                    name: "Arabic", iso: "ar", rtl: true, isDefault }
//                                    (GAP-LG04/LG05/LG08)
//   sourceLanguage(languages)       English, else the default one (GAP-TR02)
//   translationRows(source, target) [{ key, source, saved }] – source keys first,
//                                    then keys only the target has (GAP-TR03)
//   isMissing(text)                 empty / blank
//   placeholders(text)              ["{name}", "{{1}}", "{{{senderName}}}"]
//   missingPlaceholders(source, text)  the source's placeholders the text lacks (GAP-TR05)
//   matches(row, value, query)      search on key, source and translation
//   PAGE_SIZE                       10 rows (GAP-TR06)
// =============================================================

export const PAGE_SIZE = 10

// Right-to-left scripts
const RTL = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'ckb', 'dv', 'ku'])

// Common ISO 639-1 codes – to find the code of a file named after its language
const CODES = ['en', 'ar', 'fr', 'de', 'es', 'it', 'pt', 'ru', 'tr', 'fa', 'ur', 'hi', 'bn', 'zh', 'ja', 'ko', 'id', 'ms', 'th', 'vi', 'nl', 'pl', 'sv', 'no', 'da', 'fi', 'el', 'he', 'uk', 'ro', 'cs', 'hu', 'sw', 'ta', 'te', 'mr', 'gu', 'pa', 'ps', 'ku', 'az', 'kk', 'uz', 'tl', 'am', 'so', 'ha', 'yo']

let names
function displayNames() {
  if (names === undefined) {
    try {
      names = new Intl.DisplayNames(['en'], { type: 'language' })
    } catch {
      names = null
    }
  }
  return names
}

const nameOf = (iso) => displayNames()?.of(iso) ?? iso.toUpperCase()

function isoOf(name) {
  const wanted = name.trim().toLowerCase()
  return CODES.find((code) => nameOf(code).toLowerCase() === wanted) ?? null
}

export function toLanguage(file, defaultCode = '') {
  const code = file.replace(/\.json$/i, '')
  const label = code.replace(/^lang-/i, '').trim()
  const looksLikeCode = /^[a-z]{2,3}(-[a-z]{2})?$/i.test(label)
  const iso = looksLikeCode ? label.toLowerCase() : isoOf(label)
  const name = looksLikeCode ? nameOf(label.toLowerCase()) : label
  const wanted = defaultCode.trim().toLowerCase()
  return {
    code,
    name,
    iso,
    rtl: Boolean(iso) && RTL.has(iso.split('-')[0]),
    isDefault: Boolean(wanted) && (code.toLowerCase() === wanted || label.toLowerCase() === wanted),
  }
}

export const sourceLanguage = (languages) => languages.find((language) => language.iso === 'en') ?? languages.find((language) => language.isDefault) ?? languages[0] ?? null

const asText = (value) => (value === null || value === undefined ? '' : typeof value === 'string' ? value : String(value))

export function translationRows(source, target) {
  const keys = [...Object.keys(source), ...Object.keys(target).filter((key) => !(key in source))]
  return keys.map((key) => ({ key, source: asText(source[key]), saved: asText(target[key]) }))
}

export const isMissing = (text) => !asText(text).trim()

// {{{senderName}}} · {{1}} · {name} · {count}
const PLACEHOLDER = /\{\{\{[^{}]+\}\}\}|\{\{[^{}]+\}\}|\{[^{}]+\}/g

export const placeholders = (text) => [...new Set(asText(text).match(PLACEHOLDER) ?? [])]

export function missingPlaceholders(source, text) {
  const present = new Set(placeholders(text))
  return placeholders(source).filter((token) => !present.has(token))
}

export function matches(row, value, query) {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return true
  return [row.key, row.source, value].some((text) => asText(text).toLowerCase().includes(wanted))
}
