// =============================================================
// App-wide constants – one place to change app defaults.
// =============================================================

// Keys used in localStorage (prefixed to avoid clashing with other apps)
export const STORAGE_KEYS = {
  theme: 'omni-theme',
  language: 'omni-language',
  sidebarCollapsed: 'omni-sidebar-collapsed',
  authToken: 'omni-auth-token',
  adminToken: 'omni-admin-token', // admin panel (/admin) – separate from the user's session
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

// Backend API (values come from .env.local – see .env.example).
// Empty base URL = same origin; in dev Vite proxies /api to the backend.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
// The API token comes from the sign-in screen (shared/session/authToken.js)
