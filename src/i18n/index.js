// =============================================================
// i18n setup (react-i18next)
// -------------------------------------------------------------
// - Translations live in src/locales/<code>.json
// - The chosen language is saved in localStorage
// - On every language change we update <html lang dir>, which:
//     * flips the whole layout to RTL for Arabic (see postcss-rtlcss)
//     * helps screen readers & the browser pick the right font
// Imported once in main.jsx – after that just use useTranslation().
// =============================================================
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { STORAGE_KEYS, LANGUAGES, DEFAULT_LANGUAGE } from '@/config/app.config'
import { storage } from '@/shared/utils/storage'
import en from '@/locales/en.json'
import ar from '@/locales/ar.json'

// Saved language, ignored if it's not supported
const saved = storage.get(STORAGE_KEYS.language)
const initialLanguage = saved in LANGUAGES ? saved : DEFAULT_LANGUAGE

// Sync <html> + storage with the active language
function applyLanguage(language) {
  document.documentElement.lang = language
  document.documentElement.dir = LANGUAGES[language].dir
  storage.set(STORAGE_KEYS.language, language)
}

i18n.on('languageChanged', applyLanguage)

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE, // missing Arabic key → show English instead
  supportedLngs: Object.keys(LANGUAGES),
  interpolation: { escapeValue: false }, // React already escapes output
  initAsync: false, // resources are bundled, so init synchronously (no flash)
})

export default i18n
