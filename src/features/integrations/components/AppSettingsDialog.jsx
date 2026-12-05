// =============================================================
// <AppSettingsDialog /> – connect / edit an app that uses a form
//   SMTP Email   Figma "SMTP Email" (560): host · port · username · password ·
//                encryption · from name · from email · send a test email to
//                → "Send test & save"; failed → red notice on top, "!" on
//                username + password, button "Try again" (I-15)
//   MySQL        Figma "Connect MySQL" (540): host · port · database · username ·
//                password · grey notice · SSL → "Test & connect" (fails like SMTP, I-16)
//   External API Figma "Connect an external API" (540): name · base URL ·
//                authentication (I-18: fields change with it) · default headers
//                → "Save connection"
// Fields: 40px, radius 10, two per row where Figma pairs them.
// Edit (I-11): same form filled in; secrets stay empty = keep the saved one.
// Mock: a password containing "wrong" makes the test fail (integrations.api.js).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import Select from '@/shared/components/Select/Select'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { saveAppSettings } from '../integrations.api'
import { SETTINGS_FORMS, initialValues, validateSettings, visibleFields } from '../integrations.utils'
import { AppTile } from './AppCard'

const LTR_FIELDS = ['host', 'port', 'username', 'fromEmail', 'testEmail', 'database', 'baseUrl', 'token', 'headerName', 'headers']

// invalid → aria-invalid · flagged → red "!" (failed test only, I-15)
// Also used by Channels → Cloud API "Permanent access token".
export function SecretInput({ id, describedBy, value, onChange, placeholder, invalid, flagged }) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(false)
  return (
    <TextInput
      id={id}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      type={shown ? 'text' : 'password'}
      dir="ltr"
      autoComplete="new-password"
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      suffix={
        <>
          <button type="button" className="omni-int-reveal" aria-pressed={shown} onClick={() => setShown((current) => !current)}>
            {t(shown ? 'integrations.hide' : 'integrations.show')}
          </button>
          {flagged && <span className="omni-int-invalid" aria-hidden="true">!</span>}
        </>
      }
    />
  )
}

function AppSettingsDialog({ app, onSaved, onClose }) {
  const { t } = useTranslation()
  const editing = app.status === 'connected'
  const form = SETTINGS_FORMS[app.kind]
  const [values, setValues] = useState(() => initialValues(app.kind, app.settings))
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [authFailed, setAuthFailed] = useState(false)

  const errors = attempted ? validateSettings(app.kind, values, editing) : {}
  const fields = visibleFields(app.kind, values)
  const set = (name) => (value) => setValues((current) => ({ ...current, [name]: value }))

  const submit = async () => {
    setAttempted(true)
    if (Object.keys(validateSettings(app.kind, values, editing)).length) return
    setSaving(true)
    try {
      const saved = await saveAppSettings(app.id, values)
      onSaved(saved, { editing, testEmail: values.testEmail })
    } catch (error) {
      setSaving(false)
      setAuthFailed(error.code === 'auth')
    }
  }

  const submitLabel = authFailed ? t('integrations.settings.tryAgain') : editing ? t('integrations.settings.saveChanges') : t(`integrations.settings.${app.kind}.submit`)

  const renderField = (field) => {
    if (field.name === 'notice') {
      return (
        <p key="notice" className="omni-int-note omni-int-form__full">
          {t(`integrations.settings.${app.kind}.notice`)}
        </p>
      )
    }
    const invalidAuth = authFailed && form.authFields.includes(field.name)
    const errorCode = errors[field.name]
    const secret = field.type === 'password'
    return (
      <FormField
        key={field.name}
        label={t(`integrations.fields.${field.label ?? field.name}`)}
        required={field.required}
        optional={field.optional ? t('integrations.optional') : undefined}
        hint={field.hint ? t(`integrations.settings.${app.kind}.${field.name}Hint`) : undefined}
        error={errorCode ? t(`integrations.errors.${errorCode}`) : undefined}
        className={`${field.half ? '' : 'omni-int-form__full'} ${invalidAuth ? 'has-error' : ''}`}
      >
        {(id, describedBy) =>
          field.type === 'select' ? (
            <Select
              id={id}
              label={t(`integrations.fields.${field.name}`)}
              value={values[field.name]}
              options={field.options.map((value) => ({ value, label: t(`integrations.options.${field.name}.${value}`) }))}
              onChange={set(field.name)}
            />
          ) : secret ? (
            <SecretInput
              id={id}
              describedBy={describedBy}
              value={values[field.name]}
              invalid={invalidAuth || Boolean(errorCode)}
              flagged={invalidAuth}
              placeholder={editing ? t('integrations.settings.keepSecret') : undefined}
              onChange={(event) => set(field.name)(event.target.value)}
            />
          ) : (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalidAuth || Boolean(errorCode) || undefined}
              type={field.type === 'number' ? 'text' : field.type ?? 'text'}
              inputMode={field.type === 'number' ? 'numeric' : undefined}
              dir={LTR_FIELDS.includes(field.name) ? 'ltr' : 'auto'}
              value={values[field.name]}
              placeholder={field.placeholder ?? t(`integrations.placeholders.${field.name}`, { defaultValue: '' })}
              onChange={(event) => set(field.name)(event.target.value)}
              suffix={invalidAuth ? <span className="omni-int-invalid" aria-hidden="true">!</span> : undefined}
            />
          )
        }
      </FormField>
    )
  }

  return (
    <Modal
      variant="plain"
      className={`omni-int-dialog omni-int-dialog--${app.kind}`}
      title={
        app.kind === 'smtp' ? (
          <span className="omni-int-dialog__title">
            <AppTile app={app} size={40} />
            <span>
              {t('integrations.settings.smtp.title')}
              <small>{t('integrations.settings.smtp.subtitle')}</small>
            </span>
          </span>
        ) : (
          t(`integrations.settings.${app.kind}.title`)
        )
      }
      subtitle={app.kind === 'smtp' ? undefined : t(`integrations.settings.${app.kind}.subtitle`)}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving}>
            {submitLabel}
          </Button>
        </>
      }
    >
      {authFailed && (
        <Notice tone="danger" className="omni-int-alert">
          <span role="alert">{t(`integrations.settings.${app.kind}.failed`, { host: values.host, user: values.username })}</span>
        </Notice>
      )}
      <div className="omni-int-form">{fields.map(renderField)}</div>
    </Modal>
  )
}

export default AppSettingsDialog
