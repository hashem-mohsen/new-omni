// =============================================================
// N · Entry (email first) – /sign-up
//   N1 default · N2 invalid email · N3 Google sign-in cancelled
//   L3 after logging out (state.loggedOut) → "You've been logged out" notice
// "Continue" (and the "sign in" link) → Sign in with the email (GAP-002).
// Google / Facebook are UI only until the backend has OAuth (GAP-003):
// the future OAuth redirect lands here with ?error=google_cancelled → N3.
// =============================================================
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import { FloatingInput } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import googleLogo from '@/assets/images/auth/google.svg'
import facebookLogo from '@/assets/images/auth/facebook.svg'
import AuthLayout from '../components/AuthLayout'
import { AuthForm, AuthHeading, LegalLink, TextButton } from '../components/AuthParts'
import { AUTH_ROUTES } from '../auth.routes'
import { validateEmail } from '../auth.validation'

const SOCIAL = [
  { id: 'google', logo: googleLogo },
  { id: 'facebook', logo: facebookLogo },
]

function EntryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [error, setError] = useState(null)
  const googleCancelled = searchParams.get('error') === 'google_cancelled'
  const loggedOut = Boolean(location.state?.loggedOut)

  const submit = () => {
    const problem = validateEmail(email)
    setError(problem)
    if (!problem) navigate(AUTH_ROUTES.signIn, { state: { email: email.trim() } })
  }

  return (
    <AuthLayout>
      <AuthHeading
        top={t('auth.entry.titleTop')}
        highlight={t('auth.entry.titleHighlight')}
        subtitle={
          <Trans
            i18nKey="auth.entry.subtitle"
            components={{ action: <TextButton onClick={submit} /> }}
          />
        }
      />

      <AuthForm onSubmit={submit}>
        {loggedOut && (
          <Notice tone="success" icon="check-circle" className="omni-auth-notice">
            {t('auth.entry.loggedOut')}
          </Notice>
        )}
        {googleCancelled && (
          <Notice tone="warning" className="omni-auth-notice">
            {t('auth.entry.googleCancelled')}
          </Notice>
        )}

        <FloatingInput
          size="lg"
          label={t('auth.fields.email')}
          type="email"
          name="email"
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError(null)
          }}
          error={error && t(`auth.errors.${error}`)}
        />

        <Button type="submit" variant="primary" size="2xl" pill>
          {t('auth.entry.continue')}
        </Button>

        <div className="omni-auth-divider">
          <span>{t('auth.or')}</span>
        </div>

        {SOCIAL.map((provider) => (
          <Button
            key={provider.id}
            size="2xl"
            pill
            onClick={() => toast(t('auth.entry.socialUnavailable', { provider: t(`auth.entry.${provider.id}`) }), { tone: 'neutral' })}
          >
            <img src={provider.logo} alt="" width={20} height={20} />
            {t(`auth.entry.${provider.id}Button`)}
          </Button>
        ))}

        <p className="omni-auth-legal">
          <Trans
            i18nKey="auth.entry.legal"
            components={{ privacy: <LegalLink type="privacy" />, terms: <LegalLink type="terms" /> }}
          />
        </p>
      </AuthForm>
    </AuthLayout>
  )
}

export default EntryPage
