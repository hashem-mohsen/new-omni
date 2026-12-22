// =============================================================
// Admin Channels › Instagram – /admin/channels/instagram
// (Figma "Channels · Instagram — Default / Error / Saved")
//   <TopBar /> Admin / Channels / Instagram · [Save changes] (enabled once something changed)
//   (errors) red banner "Couldn't save Instagram settings – Check the highlighted fields."
//   left (fill):  Webhook – Callback URL · Verify token · OAuth redirect URL
//                 (read-only + Copy; "Add it under Valid OAuth Redirect URIs.")
//                 App credentials – App ID * (🔑) · App secret * (👁, 32 characters)
//   right (340):  Status (Configured / Incomplete) · Setup steps 1–4 + Open Meta
// Data: get_web_pvt – instaWebhook (callback URL; its last part is the verify
// token), instaCallBack (OAuth redirect), insta_app_id, insta_app_secret.
// Save sends the whole object back with the edited credentials
// (update_insta_config) → toast "Instagram settings saved".
// Leaving with unsaved changes asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { ChannelFrame, ChannelStatusCard, CopyField, SecretToggle, SetupStepsCard } from '../components/ChannelParts'
import { getWebSettings, updateInstagramSettings } from '../admin.api'

// Meta app secrets are 32 characters (Figma "Error")
const SECRET_LENGTH = 32

const text = (value) => (value === null || value === undefined ? '' : String(value).trim())

function credentialErrors({ appId, appSecret }) {
  const errors = {}
  if (!appId.trim()) errors.appId = 'appIdRequired'
  if (!appSecret.trim()) errors.appSecret = 'secretRequired'
  else if (appSecret.trim().length !== SECRET_LENGTH) errors.appSecret = 'secretLength'
  return errors
}

// The callback URL ends with the verify token: …/api/insta/webhook/<token>
const verifyToken = (url) => text(url).split('/').filter(Boolean).pop() ?? ''

function InstagramForm({ settings, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const initial = { appId: text(settings.insta_app_id), appSecret: text(settings.insta_app_secret) }
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? credentialErrors(values) : {}
  const hasErrors = Object.keys(errors).length > 0
  const configured = Object.keys(credentialErrors(initial)).length === 0

  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.instagram.errors.${errors[id]}`, { count: SECRET_LENGTH })}
      </>
    )

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(credentialErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = { ...settings, insta_app_id: values.appId.trim(), insta_app_secret: values.appSecret.trim() }
      await updateInstagramSettings(next)
      toast(t('admin.instagram.saved'))
      onSaved(next)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
    }
  }

  const change = (id) => (event) => setValues((current) => ({ ...current, [id]: event.target.value }))

  return (
    <ChannelFrame
      title={t('admin.instagram.title')}
      subtitle={t('admin.instagram.subtitle')}
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {(hasErrors || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.instagram.errors.title')}>
          {saveError ?? t('admin.instagram.errors.text')}
        </Notice>
      )}

      <div className="omni-admin-whatsapp__layout">
        <div className="omni-admin-whatsapp__main">
          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.instagram.webhook')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.instagram.webhookHint')}</p>
            </header>
            <CopyField label={t('admin.instagram.callbackUrl')} value={text(settings.instaWebhook)} copiedMessage={t('admin.instagram.copied.callbackUrl')} />
            <CopyField label={t('admin.instagram.verifyToken')} value={verifyToken(settings.instaWebhook)} copiedMessage={t('admin.instagram.copied.verifyToken')} />
            <CopyField
              label={t('admin.instagram.redirectUrl')}
              value={text(settings.instaCallBack)}
              copiedMessage={t('admin.instagram.copied.redirectUrl')}
              hint={t('admin.instagram.redirectHint')}
            />
          </Panel>

          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.whatsapp.signup.credentials')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.whatsapp.signup.credentialsHint')}</p>
            </header>
            <FormField label={t('admin.whatsapp.signup.fields.appId')} required error={fieldError('appId')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-describedby={describedBy}
                  aria-invalid={errors.appId ? true : undefined}
                  prefix={<Icon name="key" size={15} className="omni-admin-instagram__key" />}
                  value={values.appId}
                  onChange={change('appId')}
                />
              )}
            </FormField>
            <FormField label={t('admin.whatsapp.signup.fields.appSecret')} required hint={t('admin.instagram.secretHint')} error={fieldError('appSecret')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  dir="ltr"
                  type={shown ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby={describedBy}
                  aria-invalid={errors.appSecret ? true : undefined}
                  value={values.appSecret}
                  onChange={change('appSecret')}
                  suffix={<SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />}
                />
              )}
            </FormField>
          </Panel>
        </div>

        <aside className="omni-admin-whatsapp__side">
          <ChannelStatusCard state={configured ? 'configured' : 'incomplete'} text={t(configured ? 'admin.instagram.status.configuredText' : 'admin.instagram.status.incompleteText')} />
          <SetupStepsCard steps={[1, 2, 3, 4].map((step) => t(`admin.instagram.steps.step${step}`))} />
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </ChannelFrame>
  )
}

function AdminInstagramPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getWebSettings)
  // The last saved settings – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const settings = saved ?? data

  if (!settings) {
    return (
      <ChannelFrame title={t('admin.instagram.title')} subtitle={t('admin.instagram.subtitle')} busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'instagram'} title={t(error ? 'admin.instagram.loadError' : 'admin.instagram.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </ChannelFrame>
    )
  }

  // Re-mount after a save so the form starts from the saved values
  return <InstagramForm key={`${settings.insta_app_id}:${settings.insta_app_secret}`} settings={settings} onSaved={setSaved} />
}

export default AdminInstagramPage
