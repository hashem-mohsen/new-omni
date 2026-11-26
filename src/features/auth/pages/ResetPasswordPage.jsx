// =============================================================
// Reset password – /recovery-user/<token>[?email=…]  (link from the recovery email)
//   R3 choose a new password · R4 passwords don't match
//   R5 link expired · R6 password updated
// There is no "check link" endpoint: an invalid / expired link shows R5
// when the new password is submitted (or right away without a token).
// `email` is optional (the link doesn't carry it today) – only used in the
// R3 subtitle and "Back to sign in".
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import { FieldError, PasswordInput } from '@/shared/components/FormField/FormField'
import AuthLayout from '../components/AuthLayout'
import { AuthForm, AuthHeading, BackToSignIn } from '../components/AuthParts'
import { AUTH_ROUTES } from '../auth.routes'
import { resetPassword } from '../auth.api'
import { requestErrorKey } from '../auth.errors'
import { collectErrors, validateNewPassword } from '../auth.validation'

const EXPIRED = 410

function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { token = '' } = useParams()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') || undefined
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('form') // form | expired | done

  const expired = status === 'expired' || !token

  const submit = async () => {
    const found = collectErrors({
      password: validateNewPassword(form.password),
      confirm: form.confirm === form.password ? null : 'passwordMismatch',
    })
    setErrors(found)
    setRequestError(null)
    if (Object.keys(found).length) return

    setSaving(true)
    try {
      await resetPassword({ token, password: form.password })
      setStatus('done')
    } catch (problem) {
      if (problem.status === EXPIRED) setStatus('expired')
      else setRequestError(requestErrorKey(problem))
      setSaving(false)
    }
  }

  // ---------- R5 · Link expired / invalid ----------
  if (expired) {
    return (
      <AuthLayout>
        <AuthHeading
          top={t('auth.expired.titleTop')}
          highlight={t('auth.expired.titleHighlight')}
          subtitle={t('auth.expired.subtitle')}
        />
        <div className="omni-auth-form">
          <Button variant="primary" size="2xl" pill onClick={() => navigate(AUTH_ROUTES.forgotPassword, { state: { email } })}>
            {t('auth.expired.request')}
          </Button>
          <BackToSignIn email={email} />
        </div>
      </AuthLayout>
    )
  }

  // ---------- R6 · Password updated ----------
  if (status === 'done') {
    return (
      <AuthLayout>
        <AuthHeading
          top={t('auth.updated.titleTop')}
          highlight={t('auth.updated.titleHighlight')}
          subtitle={t('auth.updated.subtitle')}
        />
        <div className="omni-auth-form">
          <Button variant="primary" size="2xl" pill onClick={() => navigate(AUTH_ROUTES.signIn, { state: { email } })}>
            {t('auth.backToSignIn')}
          </Button>
        </div>
      </AuthLayout>
    )
  }

  // ---------- R3 / R4 · Choose a new password ----------
  const errorText = (field) => errors[field] && t(`auth.errors.${errors[field]}`)
  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: null }))
  }

  return (
    <AuthLayout>
      <AuthHeading
        top={t('auth.reset.titleTop')}
        highlight={t('auth.reset.titleHighlight')}
        subtitle={email ? t('auth.reset.subtitle', { email }) : t('auth.reset.subtitleNoEmail')}
      />
      <AuthForm onSubmit={submit}>
        {email && <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />}
        <PasswordInput
          label={t('auth.fields.newPassword')}
          name="new-password"
          autoComplete="new-password"
          autoFocus
          value={form.password}
          onChange={update('password')}
          error={errorText('password')}
        />
        <PasswordInput
          label={t('auth.fields.confirmPassword')}
          name="confirm-password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errorText('confirm')}
        />
        {requestError && (
          <FieldError>{requestError.key ? t(`auth.errors.${requestError.key}`) : requestError.message}</FieldError>
        )}
        <Button type="submit" variant="primary" size="2xl" pill loading={saving}>
          {saving ? t('auth.reset.submitting') : t('auth.reset.submit')}
        </Button>
        <BackToSignIn email={email} />
      </AuthForm>
    </AuthLayout>
  )
}

export default ResetPasswordPage
