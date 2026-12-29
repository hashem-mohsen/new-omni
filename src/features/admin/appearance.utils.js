// =============================================================
// Settings › Appearance – helpers
//   COLOR_FIELDS                   the 6 editable colours, in form order
//   readColors(data, mode)         { primary, accent, … } of one mode (light | dark)
//   applyColor(data, field, mode, hex)   new themeData with the colour set (GAP-E03/E04)
//   RADIUS_OPTIONS · readRadius · applyRadius     corner radius presets (GAP-E05)
//   SHADOW_OPTIONS · readShadow · applyShadow     shadow presets (GAP-E06)
//   fontName · fontOptions · applyFont · SIZE_OPTIONS   typography (GAP-E07)
//   isHex(value)                   "#E8590C" – 6-digit hex only (Figma error)
//   SUGGESTED_COLORS               colour picker suggestions
//   textOn(hex)                    readable text colour on a filled background
//   hasName(themes, name, exceptId)   name taken? (case ignored, GAP-E11)
//   uniqueName(name, themes)       "Sunset" → "Sunset (2)" (GAP-I03)
//   parseThemeFile(text, fileName) exported .json → { name, description, themeData } | null (GAP-I01/I02)
//   exportTheme(theme, themeData)  download <name>.json in the same shape
//   THEME_FILE_MAX                 1 MB
//   withoutStamp(data)             themeData without the server's lastUpdated
// =============================================================
import { downloadFile } from '@/features/calls/calls.utils'
import { textOn } from '@/shared/theme/brandTheme'

export const COLOR_FIELDS = ['primary', 'accent', 'background', 'surface', 'text', 'border']

// Field → themeData key prefix; `_light` / `_dark` is added for the mode
const COLOR_KEYS = {
  primary: ['primary'],
  accent: ['accent'],
  background: ['background_default'],
  surface: ['background_paper'],
  text: ['text_primary'],
  border: ['border', 'divider'],
}

const BASE_KEYS = new Set(Object.values(COLOR_KEYS).flatMap((prefixes) => prefixes.flatMap((prefix) => [`${prefix}_light`, `${prefix}_dark`])))

const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.trim().toLowerCase() === b.trim().toLowerCase()

export const isHex = (value) => /^#[0-9a-f]{6}$/i.test(String(value ?? '').trim())

export function readColors(data, mode) {
  return Object.fromEntries(COLOR_FIELDS.map((field) => [field, String(data?.[`${COLOR_KEYS[field][0]}_${mode}`] ?? '')]))
}

// Replaces `from` with `to` in every key ending in _<mode> (nested objects
// included), except the base keys of the 6 colours.
function cascade(node, mode, from, to) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return node
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => {
      if (value && typeof value === 'object') return [key, cascade(value, mode, from, to)]
      if (key.endsWith(`_${mode}`) && !BASE_KEYS.has(key) && same(value, from)) return [key, to]
      return [key, value]
    }),
  )
}

// The colour's own keys always change. Other keys of the same mode that used
// the old colour follow it (buttons, tabs, switches…) – but only when no other
// of the 6 colours has that value, so e.g. black text doesn't follow a black
// primary (GAP-E04).
export function applyColor(data, field, mode, hex) {
  const colors = readColors(data, mode)
  const from = colors[field]
  const shared = COLOR_FIELDS.some((other) => other !== field && same(colors[other], from))
  const next = from && !shared && isHex(from) ? cascade(data, mode, from, hex) : { ...data }
  COLOR_KEYS[field].forEach((prefix) => {
    next[`${prefix}_${mode}`] = hex
  })
  return next
}

// ---------- Corner radius ----------
export const RADIUS_OPTIONS = ['none', 'small', 'medium', 'large', 'full']
const RADIUS_VALUES = { none: 0, small: 4, medium: 8, large: 12, full: 20 }
const PILL = 999

// [path, pill when "full"]
const RADIUS_PATHS = [
  ['button.contained.borderRadius', true],
  ['button.outlined.borderRadius', true],
  ['button.text.borderRadius', true],
  ['chip.borderRadius', true],
  ['pagination.borderRadius', true],
  ['card.borderRadius'],
  ['paper.borderRadius'],
  ['box.defaultBorderRadius'],
  ['textField.borderRadius'],
  ['dialog.borderRadius'],
  ['menu.borderRadius'],
  ['menu.itemBorderRadius'],
  ['drawer.itemBorderRadius'],
  ['list.itemBorderRadius'],
  ['alert.borderRadius'],
  ['snackbar.borderRadius'],
  ['accordion.borderRadius'],
]

const getPath = (data, path) => path.split('.').reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), data)

// Sets a value only where the key already exists (no new keys)
function setPath(data, path, value) {
  const [key, ...rest] = path.split('.')
  if (!data || typeof data !== 'object' || !(key in data)) return data
  return { ...data, [key]: rest.length ? setPath(data[key], rest.join('.'), value) : value }
}

function nearest(options, values, current) {
  return options.reduce((best, option) => (Math.abs(values[option] - current) < Math.abs(values[best] - current) ? option : best), options[0])
}

export function readRadius(data) {
  const radius = Number(getPath(data, 'card.borderRadius'))
  return Number.isFinite(radius) ? nearest(RADIUS_OPTIONS, RADIUS_VALUES, radius) : 'medium'
}

export function applyRadius(data, option) {
  const base = RADIUS_VALUES[option]
  return RADIUS_PATHS.reduce((next, [path, pill]) => setPath(next, path, option === 'full' && pill ? PILL : base), data)
}

// ---------- Shadows ----------
export const SHADOW_OPTIONS = ['none', 'soft', 'strong']

const SHADOWS = {
  none: { card: 'none', hover: 'none', button: 'none', menu: 'none', elevations: ['none', 'none', 'none', 'none'] },
  soft: {
    card: '0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.04)',
    hover: '0 4px 16px 0 rgba(0, 0, 0, 0.10)',
    button: '0 1px 4px 0 rgba(0, 0, 0, 0.1)',
    menu: '0 4px 16px 0 rgba(0, 0, 0, 0.10)',
    elevations: ['0 1px 3px 0 rgba(0, 0, 0, 0.06)', '0 2px 6px 0 rgba(0, 0, 0, 0.08)', '0 4px 12px 0 rgba(0, 0, 0, 0.10)', '0 8px 24px 0 rgba(0, 0, 0, 0.12)'],
  },
  strong: {
    card: '0 8px 24px 0 rgba(0, 0, 0, 0.12)',
    hover: '0 12px 32px 0 rgba(0, 0, 0, 0.18)',
    button: '0 4px 12px 0 rgba(0, 0, 0, 0.2)',
    menu: '0 12px 32px 0 rgba(0, 0, 0, 0.18)',
    elevations: ['0 2px 6px 0 rgba(0, 0, 0, 0.10)', '0 6px 16px 0 rgba(0, 0, 0, 0.14)', '0 10px 28px 0 rgba(0, 0, 0, 0.18)', '0 16px 40px 0 rgba(0, 0, 0, 0.22)'],
  },
}

export const shadowValue = (option) => SHADOWS[option].card

// The biggest blur in the card shadow: none → none, ≤ 12px → soft, else strong
export function readShadow(data) {
  const shadow = String(getPath(data, 'card.boxShadow') ?? '').trim()
  if (!shadow || shadow === 'none') return 'none'
  // "0 1px 6px 0 rgba(…), …" → the 3rd length of each layer is its blur
  const blurs = shadow.split(/,(?![^(]*\))/).map((layer) => {
    const lengths = layer
      .replace(/rgba?\([^)]*\)|#[0-9a-f]+/gi, '')
      .trim()
      .split(/\s+/)
      .filter((token) => /^-?\d/.test(token))
    return Number.parseFloat(lengths[2] ?? '0') || 0
  })
  return Math.max(0, ...blurs) > 12 ? 'strong' : 'soft'
}

export function applyShadow(data, option) {
  const preset = SHADOWS[option]
  let next = setPath(data, 'card.boxShadow', preset.card)
  next = setPath(next, 'card.hoverBoxShadow', preset.hover)
  next = setPath(next, 'button.contained.boxShadow', preset.button)
  next = setPath(next, 'menu.boxShadow', preset.menu)
  next = setPath(next, 'accordion.boxShadow', preset.elevations[0])
  preset.elevations.forEach((value, index) => {
    next = setPath(next, `paper.elevation${index + 1}`, value)
  })
  return next
}

// ---------- Typography ----------
const FALLBACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
const FONT_STACKS = {
  Inter: `"Inter", "SF Pro Display", ${FALLBACK}`,
  'IBM Plex Sans': `"IBM Plex Sans", ${FALLBACK}`,
  Roboto: `"Roboto", ${FALLBACK}`,
  Poppins: `"Poppins", ${FALLBACK}`,
  Cairo: `"Cairo", ${FALLBACK}`,
  System: `system-ui, ${FALLBACK}`,
}

// '"Inter", "SF Pro Display", …' → "Inter"
export function fontName(family) {
  const first = String(family ?? '').split(',')[0].trim().replace(/^["']|["']$/g, '')
  if (!first) return 'Inter'
  return first === 'system-ui' ? 'System' : first
}

export function fontOptions(current) {
  const names = Object.keys(FONT_STACKS)
  return (names.includes(current) ? names : [current, ...names]).map((name) => ({ value: name, label: name }))
}

export function applyFont(data, name) {
  return FONT_STACKS[name] ? { ...data, font_family: FONT_STACKS[name] } : data
}

export const SIZE_OPTIONS = [12, 13, 14, 15, 16, 17, 18]

export const SUGGESTED_COLORS = ['#E8590C', '#C2410C', '#F59E0B', '#D6336C', '#0D2266', '#16A34A', '#7C3AED']

// White or near-black text, whichever reads better (shared with the app theme)
export { textOn }

// ---------- Names ----------
const norm = (value) => String(value ?? '').trim().toLowerCase()

export const hasName = (themes, name, exceptId = null) => themes.some((theme) => (exceptId === null || theme.id !== exceptId) && norm(theme.name) === norm(name))

export function uniqueName(name, themes) {
  const base = name.trim()
  let count = 2
  while (hasName(themes, `${base} (${count})`)) count += 1
  return `${base} (${count})`
}

// ---------- Import / export ----------
export const THEME_FILE_MAX = 1024 * 1024

export function withoutStamp(data) {
  const next = { ...data }
  delete next.lastUpdated
  return next
}

const REQUIRED_COLORS = ['primary_light', 'background_default_light', 'text_primary_light']

const isThemeData = (data) => Boolean(data) && typeof data === 'object' && !Array.isArray(data) && REQUIRED_COLORS.every((key) => isHex(data[key]))

// { name, description, themeData } (what Export writes) or a bare themeData;
// anything else – e.g. a saved error response – is not a theme (GAP-I02)
export function parseThemeFile(text, fileName) {
  let json
  try {
    json = JSON.parse(String(text).replace(/^\uFEFF/, ''))
  } catch {
    return null
  }
  const themeData = isThemeData(json?.themeData) ? json.themeData : isThemeData(json) ? json : null
  if (!themeData) return null
  const data = withoutStamp(themeData)
  const fallback = String(fileName ?? '').replace(/\.json$/i, '').trim() || 'Imported theme'
  const name = typeof json.name === 'string' && json.name.trim() && themeData !== json ? json.name.trim() : fallback
  const description = typeof json.description === 'string' && themeData !== json ? json.description.trim() : ''
  return { name, description, themeData: data }
}

const fileSlug = (name) =>
  String(name)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'theme'

export function exportTheme(theme, themeData) {
  const data = withoutStamp(themeData)
  const content = JSON.stringify({ name: theme.name, description: theme.description, themeData: data }, null, 2)
  downloadFile(`${fileSlug(theme.name)}-theme.json`, content, 'application/json;charset=utf-8')
}
