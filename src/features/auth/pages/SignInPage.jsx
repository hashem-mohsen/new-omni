// =============================================================
// S · Sign in – /sign-in (email comes from the entry screen)
//   S1 default · S2 wrong password · S3 signing in (loading)
// Success stores the token → <GuestOnly> redirects to the dashboard.
// =============================================================
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import { PasswordInput } from '@/shared/components/FormField/FormField'
import { useSession } from '@/shared/session/sessionStore'
import AuthLayout from '../components/AuthLayout'
import { AuthForm, AuthHeading, AuthLink, EmailChip } from '../components/AuthParts'
import { AUTH_ROUTES } from '../auth.routes'
import { login } from '../auth.api'
import { requestErrorKey } from '../auth.errors'

function SignInPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signIn } = useSession()
  const email = useLocation().state?.email
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null) // { key } or { message } from the backend
  const [submitting, setSubmitting] = useState(false)

  // Opened directly (no email yet) → start from the email screen
  if (!email) return <Navigate to={AUTH_ROUTES.entry} replace />

  const submit = async () => {
    if (!password) {
      setError({ key: 'passwordRequired' })
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      signIn(await login({ email, password }))
    } catch (problem) {
      // Any rejected login shows the Figma copy (GAP-017); network/server issues their own text
      setError(requestErrorKey(problem, 'wrongPassword'))
      setSubmitting(false)
    }
  }

  const errorText = error && (error.key ? t(`auth.errors.${error.key}`) : error.message)

  return (
    <AuthLayout>
      <AuthHeading
        top={t('auth.signIn.titleTop')}
        highlight={t('auth.signIn.titleHighlight')}
        subtitle={t('auth.signIn.subtitle')}
      />

      <AuthForm onSubmit={submit}>
        <EmailChip email={email} onEdit={() => navigate(AUTH_ROUTES.entry, { state: { email } })} />

        {/* Hidden username so password managers save the right account */}
        <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />

        <div className="omni-auth-form__group">
          <PasswordInput
            label={t('auth.fields.password')}
            name="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setError(null)
            }}
            error={errorText}
          />
          <AuthLink to={AUTH_ROUTES.forgotPassword} state={{ email }} className="omni-auth-link--start">
            {t('auth.signIn.forgot')}
          </AuthLink>
        </div>

        <Button type="submit" variant="primary" size="2xl" pill loading={submitting}>
          {submitting ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
        </Button>

        <p className="omni-auth-switch">
          <Trans
            i18nKey="auth.signIn.newAccount"
            components={{ action: <AuthLink to={AUTH_ROUTES.createAccount} state={{ email }} /> }}
          />
        </p>
      </AuthForm>
    </AuthLayout>
  )
}

export default SignInPage
