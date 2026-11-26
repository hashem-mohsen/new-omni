// =============================================================
// Small building blocks shared by the auth screens
//   <AuthHeading top="WELCOME" highlight="BACK." subtitle="…" />
//       navy line + gold block (Figma "Gold block") + grey subtitle
//   <EmailChip email="lena@northstar.co" onEdit={…} />   grey row + "Edit"
//   <AuthForm onSubmit={…}>…</AuthForm>                   400px column, gap 16
//   <BackToSignIn email={email} />                        "← Back to sign in"
//   <LegalLink type="privacy">Privacy Policy</LegalLink>  temporary "#" (GAP-012)
//   <AuthLink to="/sign-in">…</AuthLink>                  underlined navy link
//   <TextButton onClick={…}>sign in</TextButton>          same look, as a <button>
// =============================================================
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { AUTH_ROUTES } from '../auth.routes'

export function AuthHeading({ top, highlight, subtitle }) {
  return (
    <div className="omni-auth-heading">
      <h1 className="omni-auth-heading__title">
        <span className="omni-auth-heading__top">{top}</span>
        <span className="omni-auth-heading__highlight">{highlight}</span>
      </h1>
      {subtitle && <p className="omni-auth-heading__subtitle">{subtitle}</p>}
    </div>
  )
}

export function EmailChip({ email, onEdit }) {
  const { t } = useTranslation()

  return (
    <div className="omni-auth-chip">
      <span className="omni-auth-chip__email" dir="ltr">
        {email}
      </span>
      <button type="button" className="omni-auth-link" onClick={onEdit} aria-label={t('auth.editEmailLabel')}>
        {t('auth.edit')}
      </button>
    </div>
  )
}

export function AuthForm({ onSubmit, children }) {
  return (
    <form
      className="omni-auth-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      {children}
    </form>
  )
}

export function AuthLink({ to, state, className = '', children }) {
  return (
    <Link to={to} state={state} className={`omni-auth-link ${className}`}>
      {children}
    </Link>
  )
}

// Looks like <AuthLink /> but runs an action (e.g. the "sign in" link in the entry subtitle)
export function TextButton({ onClick, children }) {
  return (
    <button type="button" className="omni-auth-link" onClick={onClick}>
      {children}
    </button>
  )
}

export function BackToSignIn({ email }) {
  const { t } = useTranslation()

  // Sign in needs the email – without one, start from the email screen
  return (
    <AuthLink
      to={email ? AUTH_ROUTES.signIn : AUTH_ROUTES.entry}
      state={email ? { email } : undefined}
      className="omni-auth-link--back"
    >
      <Icon name="arrow-left" size={14} flipRtl />
      {t('auth.backToSignIn')}
    </AuthLink>
  )
}

// Privacy / Terms pages don't exist yet → "#" (GAP-012)
export function LegalLink({ type, className = '', children }) {
  return (
    <a href="#" data-legal={type} className={className} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  )
}
