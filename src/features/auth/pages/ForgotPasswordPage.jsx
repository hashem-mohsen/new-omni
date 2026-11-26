// =============================================================
// R1 · Forgot password – /forgot-password  →  R2 · Check your email
// "Resend email" waits 30s between sends (GAP-016).
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import { FieldError, FloatingInput } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import AuthLayout from '../components/AuthLayout'
import { AuthForm, AuthHeading, BackToSignIn } from '../components/AuthParts'
import { AUTH_ROUTES } from '../auth.routes'
import { sendRecovery } from '../auth.api'
import { requestErrorKey } from '../auth.errors'
import { validateEmail } from '../auth.validation'

const RESEND_SECONDS = 30

// Seconds left before "Resend email" works again
function useCooldown() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!seconds) return undefined
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  return [seconds, () => setSeconds(RESEND_SECONDS)]
}

function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState(useLocation().state?.email ?? '')
  const [sentTo, setSentTo] = useState(null) // email the link went to → R2
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)
  const [cooldown, startCooldown] = useCooldown()

  const send = async (address) => {
    setSending(true)
    try {
      await sendRecovery({ email: address })
      startCooldown()
      return true
    } catch (problem) {
      setError(requestErrorKey(problem))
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
    if (await send(sentTo)) toast(t('auth.checkEmail.resent', { email: sentTo }))
  }

  const errorText = error && (error.key ? t(`auth.errors.${error.key}`) : error.message)

  // ---------- R2 · Check your email ----------
  if (sentTo) {
    return (
      <AuthLayout>
        <AuthHeading
          top={t('auth.checkEmail.titleTop')}
          highlight={t('auth.checkEmail.titleHighlight')}
          subtitle={t('auth.checkEmail.subtitle', { email: sentTo })}
        />
        <div className="omni-auth-form">
          <Button
            variant="primary"
            size="2xl"
            pill
            onClick={() => navigate(AUTH_ROUTES.signIn, { state: { email: sentTo } })}
          >
            {t('auth.backToSignIn')}
          </Button>
          <Button size="2xl" pill loading={sending} disabled={cooldown > 0} onClick={resend}>
            {cooldown > 0 ? t('auth.checkEmail.resendIn', { seconds: cooldown }) : t('auth.checkEmail.resend')}
          </Button>
          {errorText && <FieldError>{errorText}</FieldError>}
          <p className="omni-auth-note">{t('auth.checkEmail.note')}</p>
        </div>
      </AuthLayout>
    )
  }

  // ---------- R1 · Forgot password ----------
  return (
    <AuthLayout>
      <AuthHeading
        top={t('auth.forgot.titleTop')}
        highlight={t('auth.forgot.titleHighlight')}
        subtitle={t('auth.forgot.subtitle')}
      />
      <AuthForm onSubmit={submit}>
        <FloatingInput
          label={t('auth.fields.email')}
          type="email"
          name="email"
          autoComplete="email"
          dir="ltr"
          autoFocus
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError(null)
          }}
          error={errorText}
        />
        <Button type="submit" variant="primary" size="2xl" pill loading={sending}>
          {sending ? t('auth.forgot.submitting') : t('auth.forgot.submit')}
        </Button>
        <BackToSignIn email={email.trim() && !validateEmail(email) ? email.trim() : undefined} />
      </AuthForm>
    </AuthLayout>
  )
}

export default ForgotPasswordPage
