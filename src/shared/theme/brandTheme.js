// =============================================================
// brandTheme – the signed-in account's active theme (Appearance › Set active)
// applied to its screens (GAP-T13)
// -------------------------------------------------------------
// Every account picks its own theme: set-active-theme / list-themes answer
// for the token that calls them. Two scopes, each with its own token and
// saved copy:
//   "admin"  /admin/*        the admin token
//   "app"    everything else  the user's (or agent's) token
//   import '@/shared/theme/brandTheme'      (main.jsx) applies the saved copy of
//                                            the current scope at once – no flash
//   loadBrandTheme(scope, token)            list-themes → active id → get-theme →
//                                            apply + save; no token → default colours
//   saveBrandTheme(scope, themeData | null) apply + save (admin: after saving the
//                                            active theme); other open tabs follow
//                                            through the storage event
//   useBrandThemeScope()                    <html data-omni-scope="admin|app"> by route
//   textOn(color) · isLightColor(color)     readable text on a colour
// How: one <style> with the theme's values for the --omni-* variables, light
// (`_light` keys) and dark (`_dark` keys, [data-bs-theme="dark"]). Without a
// theme the SCSS values stay.
// Mapped (GAP-T03/T04): colours, status colours (light mode only, so the dark
// mode keeps its own tuned ones), the body font, the sidebar (drawer.*).
// Radius and shadows are not mapped (GAP-T05).
// =============================================================
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { STORAGE_KEYS } from '@/config/app.config'
import { api } from '@/shared/api/apiClient'
import { storage } from '@/shared/utils/storage'

const THEME_KEYS = { admin: 'omni-brand-theme-admin', app: 'omni-brand-theme-app' }
const TOKEN_KEYS = { admin: STORAGE_KEYS.adminToken, app: STORAGE_KEYS.authToken }
const STYLE_ID = 'omni-brand-theme'
const FONT_LINK_ID = 'omni-brand-font'
// Fonts index.html already loads, and the system ones
const LOADED_FONTS = ['ibm plex sans', 'ibm plex sans arabic', 'inter', 'system-ui', '-apple-system', 'segoe ui', 'sans-serif', 'roboto', 'arial', 'helvetica']

const scopeOf = (pathname) => (/^\/admin(\/|$)/.test(pathname) ? 'admin' : 'app')

// "#abc" / "#aabbcc" / "rgb(a)(…)" → [r, g, b] (0–255), else null
function channels(color) {
  const value = String(color ?? '').trim()
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1]
    return [0, 2, 4].map((start) => parseInt(digits.slice(start, start + 2), 16))
  }
  const rgb = value.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i)
  return rgb ? rgb.slice(1, 4).map(Number) : null
}

export function isLightColor(color) {
  const rgb = channels(color)
  if (!rgb) return false
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45
}

export const textOn = (color) => (isLightColor(color) ? '#111827' : '#FFFFFF')

const isColor = (value) => typeof value === 'string' && value.trim() !== '' && !/[;{}]/.test(value)

// The --omni-* values of one mode
function variables(data, mode) {
  const pick = (key) => (isColor(data[`${key}_${mode}`]) ? data[`${key}_${mode}`].trim() : null)
  const drawer = data.drawer ?? {}
  const drawerPick = (key) => (isColor(drawer[`${key}_${mode}`]) ? drawer[`${key}_${mode}`].trim() : null)
  const contained = data.button?.contained ?? {}

  const primary = pick('primary')
  const text = pick('text_primary')
  const textSecondary = pick('text_secondary')
  const border = pick('border')
  const vars = {
    '--omni-primary': primary,
    '--omni-primary-hover': primary && `color-mix(in srgb, ${primary} 82%, #000)`,
    '--omni-primary-fg': primary && (isColor(contained[`color_${mode}`]) ? contained[`color_${mode}`] : textOn(primary)),
    '--omni-focus-ring': primary && `0 0 0 3px color-mix(in srgb, ${primary} 18%, transparent)`,
    '--omni-page-bg': pick('background_default'),
    '--omni-row-hover': pick('background_default'),
    '--omni-surface': pick('background_paper'),
    '--omni-surface-solid': pick('background_paper'),
    '--omni-text-strong': text,
    // Body text sits a little lighter than titles, as the SCSS values do
    '--omni-text': text && (textSecondary ? `color-mix(in srgb, ${text} 75%, ${textSecondary})` : text),
    '--omni-text-muted': textSecondary,
    '--omni-text-subtle': pick('text_disabled'),
    '--omni-border': border,
    '--omni-link': pick('accent'),
  }

  if (mode === 'light') {
    vars['--omni-positive'] = isColor(data.success) ? data.success : null
    vars['--omni-warning'] = isColor(data.warning) ? data.warning : null
    vars['--omni-negative'] = isColor(data.error) ? data.error : null
  }

  // Sidebar (drawer.*) – text colours follow the background's lightness
  const sidebar = drawerPick('backgroundColor')
  if (sidebar) {
    Object.assign(vars, {
      '--omni-sidebar-bg': sidebar,
      '--omni-sidebar-popover-bg': sidebar,
      '--omni-sidebar-badge-ring': sidebar,
      '--omni-sidebar-hover-bg': drawerPick('itemHoverBg'),
      '--omni-sidebar-active-bg': drawerPick('itemActiveBg'),
      '--omni-sidebar-rail-active-bg': drawerPick('itemActiveBg'),
      '--omni-sidebar-active-text': drawerPick('itemActiveColor') ?? primary,
      '--omni-sidebar-indicator': drawerPick('indicatorColor') ?? primary,
    })
    if (isLightColor(sidebar)) {
      Object.assign(vars, {
        '--omni-sidebar-text': text,
        '--omni-sidebar-item-color': textSecondary,
        '--omni-sidebar-muted': pick('text_disabled'),
        '--omni-sidebar-section-title': pick('text_disabled'),
        '--omni-sidebar-search-text': textSecondary,
        '--omni-sidebar-search-border': border,
        '--omni-sidebar-kbd-border': border,
        '--omni-sidebar-line': border,
        '--omni-sidebar-border': border,
        '--omni-sidebar-edge': border,
        '--omni-sidebar-brand': primary,
        '--omni-sidebar-badge-bg': primary,
        '--omni-sidebar-badge-fg': primary && textOn(primary),
        '--omni-sidebar-avatar-bg': primary && `color-mix(in srgb, ${primary} 14%, ${sidebar})`,
        '--omni-sidebar-avatar-fg': primary,
        '--omni-sidebar-admin-subtitle': textSecondary,
      })
    }
  }

  const font = isColor(data.font_family) ? data.font_family.trim() : null
  if (font) vars['--bs-body-font-family'] = font

  return Object.entries(vars)
    .filter(([, value]) => value)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')
}

// Google Fonts for a font index.html doesn't load (GAP-T07)
function loadFont(family) {
  const name = String(family ?? '')
    .split(',')[0]
    .trim()
    .replace(/^["']|["']$/g, '')
  const link = document.getElementById(FONT_LINK_ID)
  if (!name || LOADED_FONTS.includes(name.toLowerCase())) {
    link?.remove()
    return
  }
  const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`
  if (link?.getAttribute('href') === href) return
  const next = link ?? Object.assign(document.createElement('link'), { id: FONT_LINK_ID, rel: 'stylesheet' })
  next.href = href
  if (!link) document.head.appendChild(next)
}

function apply(data) {
  let style = document.getElementById(STYLE_ID)
  if (!data || typeof data !== 'object') {
    style?.remove()
    loadFont(null)
    return
  }
  // html[…] outranks the SCSS :root / [data-bs-theme] blocks; the light keys
  // must not leak into dark mode (e.g. the status colours)
  const css = `html:not([data-bs-theme="dark"]) {\n${variables(data, 'light')}\n}\nhtml[data-bs-theme="dark"] {\n${variables(data, 'dark')}\n}\n`
  if (!style) {
    style = Object.assign(document.createElement('style'), { id: STYLE_ID })
    document.head.appendChild(style)
  }
  style.textContent = css
  loadFont(data.font_family)
}

const currentScope = () => document.documentElement.getAttribute('data-omni-scope') ?? scopeOf(window.location.pathname)

// The current scope's saved theme – only while its account is signed in
function applyCurrent() {
  const scope = currentScope()
  apply(storage.get(TOKEN_KEYS[scope], '') ? storage.get(THEME_KEYS[scope]) : null)
}

export function saveBrandTheme(scope, themeData) {
  if (themeData) storage.set(THEME_KEYS[scope], themeData)
  else storage.remove(THEME_KEYS[scope])
  if (scope === currentScope()) applyCurrent()
}

// A failure keeps the saved copy. The token is passed explicitly, so a 401
// here never signs anyone out.
export async function loadBrandTheme(scope, token) {
  if (!token) {
    saveBrandTheme(scope, null)
    return
  }
  try {
    const list = await api.get('/api/theme/list-themes', null, { token })
    const active = (list.data ?? []).find((theme) => theme.isActive)
    if (!active) {
      saveBrandTheme(scope, null)
      return
    }
    const theme = await api.get(`/api/theme/get-theme/${encodeURIComponent(active.id)}`, null, { token })
    saveBrandTheme(scope, theme.data ?? null)
  } catch {
    /* offline / not allowed – the saved copy (or the SCSS colours) stays */
  }
}

export function useBrandThemeScope() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.setAttribute('data-omni-scope', scopeOf(pathname))
    applyCurrent()
  }, [pathname])
}

// Saved copy first, before React renders
document.documentElement.setAttribute('data-omni-scope', scopeOf(window.location.pathname))
applyCurrent()

// Another tab changed the theme, or signed in / out
window.addEventListener('storage', (event) => {
  if (Object.values(THEME_KEYS).includes(event.key) || Object.values(TOKEN_KEYS).includes(event.key)) applyCurrent()
})
