// =============================================================
// App-wide constants – one place to change app defaults.
// =============================================================

// Keys used in localStorage (prefixed to avoid clashing with other apps)
export const STORAGE_KEYS = {
  theme: 'omni-theme',
  language: 'omni-language',
  sidebarCollapsed: 'omni-sidebar-collapsed',
}

// Theme options the user can pick.
// "system" = follow the device setting (prefers-color-scheme).
export const THEMES = ['light', 'dark', 'system']
export const DEFAULT_THEME = 'system'

// Supported languages. `dir` is applied to <html dir="..."> on change.
// To add a language: add it here + create src/locales/<code>.json
export const LANGUAGES = {
  en: { label: 'English', dir: 'ltr' },
  ar: { label: 'العربية', dir: 'rtl' },
}
export const DEFAULT_LANGUAGE = 'en'
