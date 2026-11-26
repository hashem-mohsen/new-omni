// =============================================================
// J · Create account – /create-account (email from the sign-in link)
//   J1 default · J2 filled · J3 validation errors · J4 creating (loading)
// Success stores the token → <GuestOnly> redirects to the dashboard.
// =============================================================
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import Checkbox from '@/shared/components/Checkbox/Checkbox'
import { FieldError, FloatingInput, PasswordInput } from '@/shared/components/FormField/FormField'
import PhoneInput from '@/shared/components/PhoneInput/PhoneInput'
import { useSession } from '@/shared/session/sessionStore'
import AuthLayout from '../components/AuthLayout'
import { AuthForm, AuthHeading, EmailChip, LegalLink } from '../components/AuthParts'
import { AUTH_ROUTES } from '../auth.routes'
import { signup } from '../auth.api'
import { requestErrorKey } from '../auth.errors'
import { collectErrors, validateMobile, validateNewPassword } from '../auth.validation'

function CreateAccountPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signIn } = useSession()
  const email = useLocation().state?.email
  const [form, setForm] = useState({ name: '', mobile: '', password: '', accepted: false })
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (!email) return <Navigate to={AUTH_ROUTES.entry} replace />

  // Editing a field clears its error (the rest stay until the next submit)
  const update = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: null }))
    setRequestError(null)
  }
  const errorText = (field) => errors[field] && t(`auth.errors.${errors[field]}`)

  const submit = async () => {
    const found = collectErrors({
      name: form.name.trim() ? null : 'nameRequired',
      mobile: validateMobile(form.mobile),
      password: validateNewPassword(form.password),
      accepted: form.accepted ? null : 'acceptPolicy',
    })
    setErrors(found)
    setRequestError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      signIn(await signup({ name: form.name.trim(), email, password: form.password, mobile: form.mobile }))
    } catch (problem) {
      // e.g. "email already registered" → the backend text
      setRequestError(requestErrorKey(problem))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeading
        top={t('auth.createAccount.titleTop')}
        highlight={t('auth.createAccount.titleHighlight')}
        subtitle={t('auth.createAccount.subtitle')}
      />

      <AuthForm onSubmit={submit}>
        <EmailChip email={email} onEdit={() => navigate(AUTH_ROUTES.entry, { state: { email } })} />

        <FloatingInput
          label={t('auth.fields.fullName')}
          name="name"
          autoComplete="name"
          autoFocus
          value={form.name}
          onChange={(event) => update('name')(event.target.value)}
          error={errorText('name')}
        />

        <PhoneInput
          label={t('auth.fields.mobile')}
          name="mobile"
          value={form.mobile}
          onChange={update('mobile')}
          hint={t('auth.createAccount.mobileHint')}
          error={errorText('mobile')}
        />

        <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />
        <PasswordInput
          label={t('auth.fields.password')}
          name="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => update('password')(event.target.value)}
          error={errorText('password')}
        />

        <div className={`omni-auth-agree ${errors.accepted ? 'has-error' : ''}`}>
          <Checkbox
            checked={form.accepted}
            onChange={update('accepted')}
            aria-invalid={errors.accepted ? true : undefined}
            label={
              <Trans
                i18nKey="auth.createAccount.agree"
                components={{ privacy: <LegalLink type="privacy" />, terms: <LegalLink type="terms" /> }}
              />
            }
          />
          {errors.accepted && <FieldError>{errorText('accepted')}</FieldError>}
        </div>

        {requestError && (
          <FieldError>{requestError.key ? t(`auth.errors.${requestError.key}`) : requestError.message}</FieldError>
        )}

        <Button type="submit" variant="primary" size="2xl" pill loading={submitting}>
          {submitting ? t('auth.createAccount.submitting') : t('auth.createAccount.submit')}
        </Button>
      </AuthForm>
    </AuthLayout>
  )
}

export default CreateAccountPage
