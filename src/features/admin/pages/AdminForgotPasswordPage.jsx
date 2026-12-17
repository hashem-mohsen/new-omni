// =============================================================
// Admin forgot password – /admin/forgot-password
//   "Reset password."  →  "Check your email." (Figma "Admin login —
//   Forgot password" / "Reset link sent"). /api/admin/send_resovery.
// "Resend link" waits 30s between sends (as the workspace screen).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import IconTile from '@/shared/components/IconTile/IconTile'
import { FieldError } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import AuthLayout from '@/features/auth/components/AuthLayout'
import { AuthForm, AuthHeading, AuthLink } from '@/features/auth/components/AuthParts'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { validateEmail } from '@/features/auth/auth.validation'
import { useCooldown } from '@/features/auth/useCooldown'
import AdminAuthField from '../components/AdminAuthField'
import { ADMIN_ROUTES } from '../admin.routes'
import { sendRecovery } from '../admin.api'
import '../Admin.scss'

function AdminForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState(useLocation().state?.email ?? '')
  const [sentTo, setSentTo] = useState(null) // email the link went to → "Check your email"
  const [error, setError] = useState(null) // { key } (admin.login.errors.*) or { message }
  const [sending, setSending] = useState(false)
  const [cooldown, startCooldown] = useCooldown()

  const send = async (address) => {
    setSending(true)
    try {
      await sendRecovery({ email: address })
      startCooldown()
      return true
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? { message: t(`auth.errors.${key}`) } : { message })
      return false
    } finally {
      setSending(false)
    }
  }

  const submit = async () => {
    const problem = validateEmail(email)
    setError(problem && { key: problem })
    if (problem) return
    if (await send(email.trim())) setSentTo(email.trim())
  }

  const resend = async () => {
    setError(null)
    if (await send(sentTo)) toast(t('admin.reset.resent', { email: sentTo }))
  }

  const errorText = error && (error.key ? t(`admin.login.errors.${error.key}`) : error.message)

  // ---------- Reset link sent ----------
  if (sentTo) {
    return (
      <AuthLayout backLink={false} className="omni-auth--admin">
        <IconTile icon="mail" tone="green" size={40} iconSize={18} className="omni-admin-auth__sent-icon" />
        <AuthHeading top={t('admin.sent.titleTop')} highlight={t('admin.sent.titleHighlight')} subtitle={t('admin.sent.subtitle', { email: sentTo })} />
        <div className="omni-auth-form">
          <Button size="xl" className="omni-admin-auth__submit" onClick={() => navigate(ADMIN_ROUTES.login, { replace: true })}>
            {t('admin.backToSignIn')}
          </Button>
          {errorText && <FieldError>{errorText}</FieldError>}
          <p className="omni-admin-auth__resend">
            {t('admin.sent.notReceived')}{' '}
            <button type="button" className="omni-admin-auth__link" disabled={sending || cooldown > 0} onClick={resend}>
              {cooldown > 0 ? t('admin.sent.resendIn', { seconds: cooldown }) : t('admin.sent.resend')}
            </button>
          </p>
        </div>
      </AuthLayout>
    )
  }

  // ---------- Reset password ----------
  return (
    <AuthLayout backLink={false} className="omni-auth--admin">
      <AuthHeading top={t('admin.reset.titleTop')} highlight={t('admin.reset.titleHighlight')} subtitle={t('admin.reset.subtitle')} />
      <AuthForm onSubmit={submit}>
        <AdminAuthField
          label={t('admin.login.email')}
          icon="mail"
          type="email"
          name="email"
          autoComplete="email"
          dir="ltr"
          placeholder={t('admin.login.emailPlaceholder')}
          autoFocus
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError(null)
          }}
          error={errorText}
        />
        <Button type="submit" variant="primary" size="xl" loading={sending} className="omni-admin-auth__submit">
          {sending ? t('admin.reset.submitting') : t('admin.reset.submit')}
        </Button>
        <AuthLink to={ADMIN_ROUTES.login} className="omni-admin-auth__back">
          <Icon name="arrow-left" size={14} flipRtl />
          {t('admin.backToSignIn')}
        </AuthLink>
      </AuthForm>
    </AuthLayout>
  )
}

export default AdminForgotPasswordPage
