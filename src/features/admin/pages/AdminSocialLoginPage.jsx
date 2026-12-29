// =============================================================
// Admin Settings › Social login – /admin/settings/social-login
// (Figma "Settings · Social login — Default / Google off / Saved")
//   <TopBar /> Admin / Settings / Social login · [Save changes] (enabled once something changed)
//   (errors) red banner "Check the highlighted fields"
//   Google   [G]  · • On ⏻ · Client ID (🔑) – "From Google Cloud Console → Credentials."
//   Facebook [FB] · • On ⏻ · App ID (🔑) · App secret (👁) · Redirect URI + Copy
// A provider turned off hides its fields; their values are still sent
// (GAP-SL02) and not checked (GAP-SL03). The redirect URI is this site's
// origin + /auth/facebook/callback (GAP-SL01).
// Data: get_social_login. Save → update_social_login with the whole object
// back, each switch in the type it came in (GAP-SL05) → "Social login saved".
// Leaving with unsaved changes asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import IconTile from '@/shared/components/IconTile/IconTile'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import Switch from '@/shared/components/Switch/Switch'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CopyField, SecretToggle } from '../components/ChannelParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getSocialLogin, updateSocialLogin } from '../admin.api'

const text = (value) => (value === null || value === undefined ? '' : String(value))
const isOn = (value) => String(value) === '1' || value === true

// 1 / 0 as a number or as a string – the type the API sent (GAP-SL05)
const asFlag = (on, original) => (typeof original === 'string' ? (on ? '1' : '0') : on ? 1 : 0)

const redirectUri = () => `${window.location.origin}/auth/facebook/callback`

function toForm(settings) {
  return {
    googleOn: isOn(settings.google_login_active),
    googleClientId: text(settings.google_client_id),
    facebookOn: isOn(settings.fb_login_active),
    facebookAppId: text(settings.fb_login_app_id),
    facebookSecret: text(settings.fb_login_app_sec),
  }
}

function socialErrors(values) {
  const errors = {}
  if (values.googleOn && !values.googleClientId.trim()) errors.googleClientId = 'clientIdRequired'
  if (values.facebookOn && !values.facebookAppId.trim()) errors.facebookAppId = 'appIdRequired'
  if (values.facebookOn && !values.facebookSecret.trim()) errors.facebookSecret = 'secretRequired'
  return errors
}

function SocialFrame({ actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.socialLogin') }]}
        title={t('admin.socialLogin.title')}
        subtitle={t('admin.socialLogin.subtitle')}
        actions={actions}
      />
      {children}
    </div>
  )
}

// [G] Google · Sign in with a Google account          • On ⏻
function ProviderCard({ letter, name, text: description, on, onToggle, children }) {
  const { t } = useTranslation()
  return (
    <Panel className="omni-admin-card omni-admin-social__card">
      <div className="omni-admin-social__head">
        <IconTile letter={letter} size={40} className="omni-admin-soft-tile omni-admin-social__tile" />
        <span className="omni-admin-social__title">
          <span className="omni-admin-plan-form__title">{name}</span>
          <span className="omni-admin-plan-form__subtitle">{description}</span>
        </span>
        <Pill size="sm" tone={on ? 'green' : 'neutral'} dot className="omni-admin-social__status">
          {t(on ? 'admin.socialLogin.on' : 'admin.socialLogin.off')}
        </Pill>
        <Switch checked={on} onChange={onToggle} label={<span className="visually-hidden">{t('admin.socialLogin.toggle', { name })}</span>} />
      </div>
      {on && children}
    </Panel>
  )
}

function SocialForm({ settings, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const initial = toForm(settings)
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? socialErrors(values) : {}
  const hasErrors = Object.keys(errors).length > 0

  const set = (id, value) => setValues((current) => ({ ...current, [id]: value }))
  const change = (id) => (event) => set(id, event.target.value)
  const invalid = (id) => (errors[id] ? true : undefined)
  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.socialLogin.errors.${errors[id]}`)}
      </>
    )

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(socialErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = {
        ...settings,
        google_client_id: values.googleClientId.trim(),
        google_login_active: asFlag(values.googleOn, settings.google_login_active),
        fb_login_app_id: values.facebookAppId.trim(),
        fb_login_app_sec: values.facebookSecret.trim(),
        fb_login_active: asFlag(values.facebookOn, settings.fb_login_active),
      }
      await updateSocialLogin(next)
      toast(t('admin.socialLogin.saved'))
      onSaved(next)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const keyIcon = <Icon name="key" size={14} className="omni-admin-general__affix" />

  return (
    <SocialFrame
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {(hasErrors || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={saveError ? t('admin.socialLogin.errors.saveTitle') : t('admin.socialLogin.errors.title')}>
          {saveError ?? t('admin.socialLogin.errors.text')}
        </Notice>
      )}

      <ProviderCard letter="G" name={t('admin.socialLogin.google.name')} text={t('admin.socialLogin.google.text')} on={values.googleOn} onToggle={(on) => set('googleOn', on)}>
        <FormField label={t('admin.socialLogin.google.clientId')} hint={t('admin.socialLogin.google.clientIdHint')} error={fieldError('googleClientId')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              aria-describedby={describedBy}
              aria-invalid={invalid('googleClientId')}
              prefix={keyIcon}
              value={values.googleClientId}
              onChange={change('googleClientId')}
            />
          )}
        </FormField>
      </ProviderCard>

      <ProviderCard letter="FB" name={t('admin.socialLogin.facebook.name')} text={t('admin.socialLogin.facebook.text')} on={values.facebookOn} onToggle={(on) => set('facebookOn', on)}>
        <div className="omni-admin-form-row omni-admin-form-row--two">
          <FormField label={t('admin.socialLogin.facebook.appId')} error={fieldError('facebookAppId')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={invalid('facebookAppId')}
                prefix={keyIcon}
                value={values.facebookAppId}
                onChange={change('facebookAppId')}
              />
            )}
          </FormField>
          <FormField label={t('admin.socialLogin.facebook.secret')} error={fieldError('facebookSecret')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                dir="ltr"
                type={shown ? 'text' : 'password'}
                autoComplete="new-password"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={invalid('facebookSecret')}
                value={values.facebookSecret}
                onChange={change('facebookSecret')}
                suffix={<SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />}
              />
            )}
          </FormField>
        </div>
        <CopyField label={t('admin.socialLogin.facebook.redirect')} value={redirectUri()} copiedMessage={t('admin.socialLogin.facebook.copied')} hint={t('admin.socialLogin.facebook.redirectHint')} />
      </ProviderCard>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </SocialFrame>
  )
}

function AdminSocialLoginPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getSocialLogin)
  // The last saved settings – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)
  const settings = saved ?? data

  if (!settings) {
    return (
      <SocialFrame busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'key'} title={t(error ? 'admin.socialLogin.loadError' : 'admin.socialLogin.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </SocialFrame>
    )
  }

  // Re-mount after a save so the form starts from the saved values
  return (
    <SocialForm
      key={version}
      settings={settings}
      onSaved={(next) => {
        setSaved(next)
        setVersion((count) => count + 1)
      }}
    />
  )
}

export default AdminSocialLoginPage
