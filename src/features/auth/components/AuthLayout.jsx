// =============================================================
// <AuthLayout /> – frame shared by every auth screen (Figma N / S / J / R)
//   ← Back to website            [Omni wordmark]
//                ┌──────── card ────────┐
//                │ {children}           │
//                └──────────────────────┘
//        English ⌄ · Privacy Policy · Terms & Conditions
// Always light (GAP-014): data-bs-theme="light" re-scopes the theme tokens.
// backLink={false} hides "← Back to website" (admin login); className adds a
// page variant (e.g. omni-auth--admin, styled in features/admin/Admin.scss).
// =============================================================
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import LanguageMenu from '@/shared/components/LanguageMenu/LanguageMenu'
import wordmark from '@/assets/icons/Official OMNI wordmark.svg'
import { LegalLink } from './AuthParts'
import '../Auth.scss'

function AuthLayout({ backLink = true, className = '', children }) {
  const { t } = useTranslation()

  return (
    <div className={`omni-auth ${className}`} data-bs-theme="light">
      <header className="omni-auth__top">
        {backLink && (
          <Link to="/" className="omni-auth__back">
            <Icon name="arrow-left" size={14} flipRtl />
            {t('auth.backToWebsite')}
          </Link>
        )}
        <Link to="/" className="omni-auth__logo">
          <img src={wordmark} alt={t('app.name')} width={168} height={40} />
        </Link>
      </header>

      <main className="omni-auth__main">
        <section className="omni-auth__card">{children}</section>
      </main>

      <footer className="omni-auth__footer">
        <LanguageMenu showLabel placement="top" />
        <span className="omni-auth__dot" aria-hidden="true" />
        <LegalLink type="privacy">{t('auth.privacyPolicy')}</LegalLink>
        <span className="omni-auth__dot" aria-hidden="true" />
        <LegalLink type="terms">{t('auth.terms')}</LegalLink>
      </footer>
    </div>
  )
}

export default AuthLayout
