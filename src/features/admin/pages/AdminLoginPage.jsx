// =============================================================
// Admin login – /admin/login (Figma "Admin login")
//   Default · Filled · Empty fields (error under each field) ·
//   Wrong credentials (alert above the fields + red password) · Signing in
// Success stores the admin token → <AdminGuestOnly> opens the overview.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import AuthLayout from '@/features/auth/components/AuthLayout'
import { AuthForm, AuthHeading, AuthLink } from '@/features/auth/components/AuthParts'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { collectErrors, validateEmail } from '@/features/auth/auth.validation'
import AdminAuthField from '../components/AdminAuthField'
import { useAdminSession } from '../adminSession'
import { ADMIN_ROUTES } from '../admin.routes'
import { login } from '../admin.api'
import '../Admin.scss'

function AdminLoginPage() {
  const { t } = useTranslation()
  const { signIn } = useAdminSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({}) // { email, password } → admin.login.errors.*
  const [failure, setFailure] = useState(null) // rejected login: { key } or { message }
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    const problems = collectErrors({
      email: validateEmail(email),
      password: password ? null : 'passwordRequired',
    })
    setErrors(problems)
    setFailure(null)
    if (Object.keys(problems).length) return

    setSubmitting(true)
    try {
      signIn(await login({ email: email.trim(), password }))
    } catch (problem) {
      // Rejected → "Check your password…"; network / server → their own text
      setFailure(requestErrorKey(problem, 'wrongCredentials'))
      setSubmitting(false)
    }
  }

  const failureText = failure && (failure.key === 'wrongCredentials' ? t('admin.login.failedText') : failure.key ? t(`auth.errors.${failure.key}`) : failure.message)
  const fieldError = (field) => errors[field] && t(`admin.login.errors.${errors[field]}`)

  return (
    <AuthLayout backLink={false} className="omni-auth--admin">
      <AuthHeading top={t('admin.login.titleTop')} highlight={t('admin.login.titleHighlight')} subtitle={t('admin.login.subtitle')} />

      <AuthForm onSubmit={submit}>
        {failure && (
          <Notice tone="danger" icon="alert-circle" title={t('admin.login.failedTitle')} className="omni-admin-auth__alert">
            {failureText}
          </Notice>
        )}

        <AdminAuthField
          label={t('admin.login.email')}
          icon="mail"
          type="email"
          name="email"
          autoComplete="username"
          dir="ltr"
          placeholder={t('admin.login.emailPlaceholder')}
          autoFocus
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setErrors((current) => ({ ...current, email: null }))
          }}
          error={fieldError('email')}
        />

        <div className="omni-admin-auth__group">
          <AdminAuthField
            label={t('admin.login.password')}
            icon="lock"
            password
            name="password"
            autoComplete="current-password"
            placeholder={t('admin.login.passwordPlaceholder')}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setErrors((current) => ({ ...current, password: null }))
              setFailure(null)
            }}
            error={fieldError('password')}
            invalid={Boolean(failure)}
          />
          <AuthLink to={ADMIN_ROUTES.forgotPassword} state={{ email: email.trim() }} className="omni-admin-auth__forgot">
            {t('admin.login.forgot')}
          </AuthLink>
        </div>

        <Button type="submit" variant="primary" size="xl" loading={submitting} className="omni-admin-auth__submit">
          {submitting ? t('admin.login.submitting') : t('admin.login.submit')}
        </Button>

        <Notice tone="neutral" icon="shield" className="omni-admin-auth__note">
          {t('admin.login.onlyAdmins')}
        </Notice>
      </AuthForm>
    </AuthLayout>
  )
}

export default AdminLoginPage
