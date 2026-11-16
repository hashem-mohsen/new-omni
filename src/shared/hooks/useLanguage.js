// =============================================================
// useLanguage – read / change the current language
// -------------------------------------------------------------
// Thin wrapper over react-i18next so components don't need to know
// about i18n internals:
//   const { language, dir, isRtl, setLanguage } = useLanguage()
// For translating text use useTranslation() → t('key') directly.
// =============================================================
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '@/config/app.config'

export function useLanguage() {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage
  const { dir } = LANGUAGES[language]

  return {
    language, // 'en' | 'ar'
    dir, // 'ltr' | 'rtl'
    isRtl: dir === 'rtl',
    setLanguage: (code) => i18n.changeLanguage(code),
  }
}
