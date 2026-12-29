// =============================================================
// Admin Settings › Email (SMTP) – /admin/settings/smtp
// (Figma "Settings · Email (SMTP) — Default / Send test / Test sent / Test failed")
//   <TopBar /> Admin / Settings / Email (SMTP) · [✈ Send test email] [Save changes]
//   (errors) red banner – the highlighted fields, a failed save, or a failed test
//   Mail server – Sender email * (✉) · Username * / SMTP host * (🌐) · Port * ·
//                 Password * (👁)
// Data: get_smtp. Save → update_smtp with the whole object → "Email settings
// saved". Send test email → checks the fields (GAP-S03) → "Send to" dialog
// (the admin's email to start, GAP-S04) → send_test_email with the values on
// screen, saved or not (GAP-S01) → "Test email sent" toast; a failure closes
// the dialog and shows the banner, and marks the password when the server
// says the login failed (GAP-S05). Leaving with unsaved changes asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { validateEmail } from '@/features/auth/auth.validation'
import { SecretToggle } from '../components/ChannelParts'
import { useAdminSession } from '../adminSession'
import { ADMIN_ROUTES } from '../admin.routes'
import { getSmtp, sendTestEmail, updateSmtp } from '../admin.api'

const FIELDS = ['email', 'username', 'host', 'port', 'password']

const text = (value) => (value === null || value === undefined ? '' : String(value))

function smtpErrors(values) {
  const errors = {}
  const email = validateEmail(values.email)
  if (email) errors.email = email
  if (!values.username.trim()) errors.username = 'usernameRequired'
  if (!values.host.trim()) errors.host = 'hostRequired'
  const port = values.port.trim()
  if (!port) errors.port = 'portRequired'
  else if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) errors.port = 'portInvalid'
  if (!values.password) errors.password = 'passwordRequired'
  return errors
}

// The server's message points at the login (GAP-S05)
const isLoginFailure = (message) => /auth|login|credential|password|535|534/i.test(String(message ?? ''))

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

function SmtpFrame({ actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.smtp') }]}
        title={t('admin.smtp.title')}
        subtitle={t('admin.smtp.subtitle')}
        actions={actions}
      />
      {children}
    </div>
  )
}

function SendTestDialog({ initialTo, busy, onSend, onClose }) {
  const { t } = useTranslation()
  const [to, setTo] = useState(initialTo)
  const [attempted, setAttempted] = useState(false)
  const problem = attempted ? validateEmail(to) : null

  const submit = () => {
    setAttempted(true)
    if (!validateEmail(to)) onSend(to.trim())
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="send"
      title={t('admin.smtp.test.title')}
      subtitle={t('admin.smtp.test.text')}
      onClose={busy ? () => {} : onClose}
      onSubmit={submit}
      className="omni-admin-dialog omni-admin-smtp__dialog"
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="primary" loading={busy}>
            {t('admin.smtp.test.send')}
          </Button>
        </>
      }
    >
      <FormField
        label={t('admin.smtp.test.to')}
        error={
          problem && (
            <>
              <Icon name="alert-circle" size={13} />
              {t(`admin.smtp.errors.${problem}`)}
            </>
          )
        }
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            type="email"
            dir="ltr"
            autoComplete="email"
            aria-describedby={describedBy}
            aria-invalid={problem ? true : undefined}
            prefix={<Icon name="mail" size={14} className="omni-admin-general__affix" />}
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        )}
      </FormField>
    </Modal>
  )
}

function SmtpForm({ settings, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const errorText = useErrorText()
  const { admin } = useAdminSession()
  const initial = Object.fromEntries(FIELDS.map((field) => [field, text(settings[field])]))
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testOpen, setTestOpen] = useState(false)
  // { title, text, password } – the banner after a failed save / test
  const [failure, setFailure] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? smtpErrors(values) : {}
  const hasErrors = Object.keys(errors).length > 0
  const passwordFailed = failure?.password && !errors.password

  // The whole object back, with the values on screen (GAP-S01)
  const payload = () => ({ ...settings, ...values, email: values.email.trim(), username: values.username.trim(), host: values.host.trim(), port: values.port.trim() })

  const fieldError = (id) => {
    const key = errors[id] ?? (id === 'password' && passwordFailed ? 'loginFailed' : null)
    return (
      key && (
        <>
          <Icon name="alert-circle" size={13} />
          {t(`admin.smtp.errors.${key}`)}
        </>
      )
    )
  }
  const invalid = (id) => (errors[id] || (id === 'password' && passwordFailed) ? true : undefined)

  // Checks the fields first; false = errors are now shown
  const check = () => {
    setAttempted(true)
    setFailure(null)
    if (Object.keys(smtpErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return false
    }
    return true
  }

  const save = async () => {
    if (!check()) return
    setSaving(true)
    try {
      const next = payload()
      await updateSmtp(next)
      toast(t('admin.smtp.saved'))
      onSaved(next)
    } catch (problem) {
      setFailure({ title: t('admin.smtp.errors.saveTitle'), text: errorText(problem) })
      setSaving(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const sendTest = async (to) => {
    setTesting(true)
    try {
      await sendTestEmail(payload(), to)
      setTestOpen(false)
      toast(t('admin.smtp.sent.title'), { description: t('admin.smtp.sent.text', { email: to }) })
    } catch (problem) {
      const message = errorText(problem)
      setTestOpen(false)
      setFailure({ title: t('admin.smtp.errors.testTitle'), text: isLoginFailure(message) ? t('admin.smtp.errors.loginText') : message, password: isLoginFailure(message) })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setTesting(false)
    }
  }

  const change = (id) => (event) => {
    setValues((current) => ({ ...current, [id]: event.target.value }))
    // A changed login no longer matches the failed test
    if (failure?.password && (id === 'password' || id === 'username')) setFailure(null)
  }

  return (
    <SmtpFrame
      actions={
        <>
          <Button size="lg" icon="send" disabled={saving} onClick={() => check() && setTestOpen(true)}>
            {t('admin.smtp.test.button')}
          </Button>
          <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
            {t('admin.whatsapp.save')}
          </Button>
        </>
      }
    >
      {(hasErrors || failure) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={failure?.title ?? t('admin.smtp.errors.title')}>
          {failure?.text ?? t('admin.smtp.errors.text')}
        </Notice>
      )}

      <Panel className="omni-admin-card omni-admin-smtp__card">
        <h2 className="omni-admin-plan-form__title">{t('admin.smtp.server')}</h2>
        <div className="omni-admin-form-row omni-admin-form-row--two">
          <FormField label={t('admin.smtp.fields.email')} required hint={t('admin.smtp.fields.emailHint')} error={fieldError('email')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                type="email"
                dir="ltr"
                autoComplete="off"
                aria-describedby={describedBy}
                aria-invalid={invalid('email')}
                prefix={<Icon name="mail" size={14} className="omni-admin-general__affix" />}
                value={values.email}
                onChange={change('email')}
              />
            )}
          </FormField>
          <FormField label={t('admin.smtp.fields.username')} required error={fieldError('username')}>
            {(id, describedBy) => (
              <TextInput id={id} dir="ltr" autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid('username')} value={values.username} onChange={change('username')} />
            )}
          </FormField>
        </div>
        <div className="omni-admin-form-row omni-admin-form-row--three">
          <FormField label={t('admin.smtp.fields.host')} required error={fieldError('host')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={invalid('host')}
                prefix={<Icon name="globe" size={14} className="omni-admin-general__affix" />}
                value={values.host}
                onChange={change('host')}
              />
            )}
          </FormField>
          <FormField label={t('admin.smtp.fields.port')} required hint={t('admin.smtp.fields.portHint')} error={fieldError('port')}>
            {(id, describedBy) => (
              <TextInput id={id} dir="ltr" inputMode="numeric" autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid('port')} value={values.port} onChange={change('port')} />
            )}
          </FormField>
          <FormField label={t('admin.smtp.fields.password')} required error={fieldError('password')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                dir="ltr"
                type={shown ? 'text' : 'password'}
                autoComplete="new-password"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={invalid('password')}
                value={values.password}
                onChange={change('password')}
                suffix={<SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />}
              />
            )}
          </FormField>
        </div>
      </Panel>

      {testOpen && <SendTestDialog initialTo={admin?.email ?? ''} busy={testing} onSend={sendTest} onClose={() => setTestOpen(false)} />}
      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </SmtpFrame>
  )
}

function AdminSmtpPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getSmtp)
  // The last saved settings – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)
  const settings = saved ?? data

  if (!settings) {
    return (
      <SmtpFrame busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'mail'} title={t(error ? 'admin.smtp.loadError' : 'admin.smtp.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </SmtpFrame>
    )
  }

  // Re-mount after a save so the form starts from the saved values
  return (
    <SmtpForm
      key={version}
      settings={settings}
      onSaved={(next) => {
        setSaved(next)
        setVersion((count) => count + 1)
      }}
    />
  )
}

export default AdminSmtpPage
