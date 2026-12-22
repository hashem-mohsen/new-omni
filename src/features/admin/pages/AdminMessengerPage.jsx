// =============================================================
// Admin Channels › Messenger – /admin/channels/messenger
// (Figma "Channels · Messenger — Default / URL copied / Error / Saved")
//   <TopBar /> Admin / Channels / Messenger · [Save changes] (enabled once something changed)
//   (errors) red banner "Couldn't save Messenger settings – Add the App secret to finish setup."
//   left (fill):  URLs for your Facebook app – OAuth redirect URL · Webhook
//                 callback URL · Verify token (read-only + Copy, hint under each)
//                 App credentials – App ID * (🔑) | App secret * (👁), side by side
//   right (340):  Status · Setup guide (6 steps) · amber "Keep the app in Live mode"
// Data: GET /api/messenger/config; Save → POST /api/messenger/config with
// { messenger_app_id, messenger_app_secret } → toast "Messenger settings saved".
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
import { useFormat } from '@/shared/hooks/useFormat'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { ChannelFrame, ChannelStatusCard, CopyField, META_DEVELOPERS_URL, SecretToggle, SetupStepsCard } from '../components/ChannelParts'
import { getMessengerConfig, saveMessengerConfig } from '../admin.api'

const FIELDS = ['appId', 'appSecret']
const STEPS = [1, 2, 3, 4, 5, 6]

const missingFields = (values) => FIELDS.filter((id) => !values[id].trim())

function MessengerForm({ config, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { locale } = useFormat()
  const initial = { appId: config.appId, appSecret: config.appSecret }
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const missing = attempted ? missingFields(values) : []
  const configured = missingFields(initial).length === 0
  const label = (id) => t(`admin.whatsapp.signup.fields.${id}`)

  const fieldError = (id) =>
    missing.includes(id) && (
      <>
        <Icon name="alert-circle" size={13} />
        {t('admin.whatsapp.signup.required', { field: label(id) })}
      </>
    )

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (missingFields(values).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = { appId: values.appId.trim(), appSecret: values.appSecret.trim() }
      await saveMessengerConfig(next)
      toast(t('admin.messenger.saved'))
      onSaved({ ...config, ...next })
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
    }
  }

  const change = (id) => (event) => setValues((current) => ({ ...current, [id]: event.target.value }))

  return (
    <ChannelFrame
      title={t('admin.messenger.title')}
      subtitle={t('admin.messenger.subtitle')}
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {(missing.length > 0 || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.messenger.errors.title')}>
          {saveError ?? t('admin.whatsapp.signup.missing.text', { fields: new Intl.ListFormat(locale, { type: 'conjunction' }).format(missing.map(label)) })}
        </Notice>
      )}

      <div className="omni-admin-whatsapp__layout">
        <div className="omni-admin-whatsapp__main">
          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.messenger.urls')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.messenger.urlsHint')}</p>
            </header>
            <CopyField
              label={t('admin.messenger.redirectUrl')}
              value={config.redirectUrl}
              copiedMessage={t('admin.messenger.copied.redirectUrl')}
              hint={t('admin.messenger.redirectHint')}
            />
            <CopyField
              label={t('admin.messenger.webhookUrl')}
              value={config.webhookUrl}
              copiedMessage={t('admin.messenger.copied.webhookUrl')}
              hint={t('admin.messenger.webhookHint')}
            />
            <CopyField
              label={t('admin.instagram.verifyToken')}
              value={config.verifyToken}
              copiedMessage={t('admin.instagram.copied.verifyToken')}
              hint={t('admin.messenger.verifyHint')}
            />
          </Panel>

          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.whatsapp.signup.credentials')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.messenger.credentialsHint')}</p>
            </header>
            <div className="omni-admin-messenger__credentials">
              <FormField label={label('appId')} required error={fieldError('appId')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-describedby={describedBy}
                    aria-invalid={missing.includes('appId') ? true : undefined}
                    prefix={<Icon name="key" size={15} className="omni-admin-instagram__key" />}
                    placeholder={t('admin.messenger.appIdPlaceholder')}
                    value={values.appId}
                    onChange={change('appId')}
                  />
                )}
              </FormField>
              <FormField label={label('appSecret')} required error={fieldError('appSecret')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    dir="ltr"
                    type={shown ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby={describedBy}
                    aria-invalid={missing.includes('appSecret') ? true : undefined}
                    placeholder={t('admin.messenger.secretPlaceholder')}
                    value={values.appSecret}
                    onChange={change('appSecret')}
                    suffix={<SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />}
                  />
                )}
              </FormField>
            </div>
          </Panel>
        </div>

        <aside className="omni-admin-whatsapp__side">
          <ChannelStatusCard
            state={configured ? 'configured' : 'incomplete'}
            text={t(configured ? 'admin.messenger.status.configuredText' : 'admin.messenger.status.incompleteText')}
          />
          <SetupStepsCard
            title={t('admin.channels.steps.guide')}
            link={null}
            steps={STEPS.map((step) => ({
              title: t(`admin.messenger.steps.step${step}.title`),
              text: t(`admin.messenger.steps.step${step}.text`),
              link: step === 1 ? { href: META_DEVELOPERS_URL, label: t('admin.messenger.steps.openFacebook') } : undefined,
            }))}
          />
          <Notice tone="warning" icon="alert-circle" className="omni-admin-alert" title={t('admin.messenger.live.title')}>
            {t('admin.messenger.live.text')}
          </Notice>
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </ChannelFrame>
  )
}

function AdminMessengerPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getMessengerConfig)
  // The last saved config – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const config = saved ?? data

  if (!config) {
    return (
      <ChannelFrame title={t('admin.messenger.title')} subtitle={t('admin.messenger.subtitle')} busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'massenger'} title={t(error ? 'admin.messenger.loadError' : 'admin.messenger.loading')}>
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
  return <MessengerForm key={`${config.appId}:${config.appSecret}`} config={config} onSaved={setSaved} />
}

export default AdminMessengerPage
