// =============================================================
// useTheme – light / dark / system theme
// -------------------------------------------------------------
// How it works:
//   - The user's choice ("light" | "dark" | "system") is saved
//     in localStorage.
//   - The *resolved* theme ("light" | "dark") is written to
//     <html data-bs-theme="..."> → Bootstrap + our CSS variables
//     switch colors automatically.
//   - In "system" mode we listen to the OS setting, so the app
//     changes live when the device switches to dark.
//
// The state lives in this module (not in a React Provider), so any
// component can call useTheme() without wrapping the app.
// =============================================================
import { useSyncExternalStore } from 'react'
import { STORAGE_KEYS, THEMES, DEFAULT_THEME } from '@/config/app.config'
import { storage } from '@/shared/utils/storage'

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

// Saved choice, ignored if it's not a valid option
const saved = storage.get(STORAGE_KEYS.theme)

// Current snapshot. Replaced (never mutated) so React detects changes.
let state = { preference: THEMES.includes(saved) ? saved : DEFAULT_THEME, theme: 'light' }

// Turn the preference into a real theme and apply it to <html>
function applyTheme() {
  const { preference } = state
  const theme = preference === 'system' ? (darkQuery.matches ? 'dark' : 'light') : preference

  state = { preference, theme }
  document.documentElement.setAttribute('data-bs-theme', theme)
  listeners.forEach((notify) => notify())
}

// Public setter: save + apply
function setPreference(preference) {
  if (!THEMES.includes(preference)) return
  state = { ...state, preference }
  storage.set(STORAGE_KEYS.theme, preference)
  applyTheme()
}

// Follow live OS changes, but only while in "system" mode
darkQuery.addEventListener('change', () => {
  if (state.preference === 'system') applyTheme()
})

// Apply once on load (this file is imported before the app renders)
applyTheme()

// React glue: re-render subscribed components when the theme changes
function subscribe(notify) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useTheme() {
  const { preference, theme } = useSyncExternalStore(subscribe, () => state)
  return { preference, theme, setPreference }
}
