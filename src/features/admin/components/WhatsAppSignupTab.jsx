// =============================================================
// Channels › WhatsApp › Embedded signup
// (Figma "Embedded signup — Default / URL copied / Error")
//   header: [Save changes] (enabled once something changed)
//   (errors) red banner "Some details are missing – Add the App ID to finish setup."
//   left (fill):  Webhook – read-only URL + [⧉ Copy] (→ "✓ Copied" + toast)
//                 App credentials – App ID * · App secret * (👁) · Configuration ID *
//   right (340):  Status (Configured / Incomplete) · Setup steps 1-2-3 +
//                 "Open Meta for Developers ↗"
// Data: get_web_pvt; Save sends the whole object back with the edited
// credentials (update_embed_config). Leaving with unsaved changes asks first.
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
import WhatsAppFrame from './WhatsAppFrame'
import { ChannelStatusCard, CopyField, SecretToggle, SetupStepsCard } from './ChannelParts'
import { getWebSettings, updateWebSettings } from '../admin.api'
import { EMBED_FIELDS, embedValues, isEmbedConfigured, missingEmbedFields } from '../whatsapp.utils'

function SignupForm({ settings, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { locale } = useFormat()
  const initial = embedValues(settings)
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const missing = attempted ? missingEmbedFields(values) : []
  const configured = isEmbedConfigured(settings)
  const label = (id) => t(`admin.whatsapp.signup.fields.${id}`)

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (missingEmbedFields(values).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = { ...settings, ...Object.fromEntries(EMBED_FIELDS.map((field) => [field.key, values[field.id].trim()])) }
      await updateWebSettings(next)
      toast(t('admin.whatsapp.signup.saved'))
      onSaved(next)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
    }
  }

  return (
    <WhatsAppFrame
      tab="signup"
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {missing.length > 0 && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.whatsapp.signup.missing.title')}>
          {t('admin.whatsapp.signup.missing.text', { fields: new Intl.ListFormat(locale, { type: 'conjunction' }).format(missing.map(label)) })}
        </Notice>
      )}
      {saveError && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.whatsapp.signup.saveFailed')}>
          {saveError}
        </Notice>
      )}

      <div className="omni-admin-whatsapp__layout">
        <div className="omni-admin-whatsapp__main">
          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.whatsapp.signup.webhook')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.whatsapp.signup.webhookHint')}</p>
            </header>
            <CopyField label={t('admin.whatsapp.signup.webhookUrl')} value={settings.webhook ?? ''} copiedMessage={t('admin.whatsapp.signup.copied')} />
          </Panel>

          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header>
              <h2 className="omni-admin-plan-form__title">{t('admin.whatsapp.signup.credentials')}</h2>
              <p className="omni-admin-plan-form__subtitle">{t('admin.whatsapp.signup.credentialsHint')}</p>
            </header>
            {EMBED_FIELDS.map((field) => (
              <FormField
                key={field.id}
                label={label(field.id)}
                required
                hint={field.id === 'configId' ? t('admin.whatsapp.signup.configHint') : undefined}
                error={
                  missing.includes(field.id) && (
                    <>
                      <Icon name="alert-circle" size={13} />
                      {t('admin.whatsapp.signup.required', { field: label(field.id) })}
                    </>
                  )
                }
              >
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    dir="ltr"
                    type={field.secret && !shown ? 'password' : 'text'}
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby={describedBy}
                    aria-invalid={missing.includes(field.id) ? true : undefined}
                    value={values[field.id]}
                    onChange={(event) => setValues((current) => ({ ...current, [field.id]: event.target.value }))}
                    suffix={
                      field.secret && <SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />
                    }
                  />
                )}
              </FormField>
            ))}
          </Panel>
        </div>

        <aside className="omni-admin-whatsapp__side">
          <ChannelStatusCard
            state={configured ? 'configured' : 'incomplete'}
            text={t(configured ? 'admin.whatsapp.signup.status.configuredText' : 'admin.whatsapp.signup.status.incompleteText')}
          />
          <SetupStepsCard steps={[1, 2, 3].map((step) => t(`admin.whatsapp.signup.steps.step${step}`))} />
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </WhatsAppFrame>
  )
}

function WhatsAppSignupTab() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getWebSettings)
  // The last saved settings – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const settings = saved ?? data

  if (!settings) {
    return (
      <WhatsAppFrame tab="signup" busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'channels'} title={t(error ? 'admin.whatsapp.loadError' : 'admin.whatsapp.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </WhatsAppFrame>
    )
  }

  // Re-mount after a save so the form starts from the saved values
  return <SignupForm key={JSON.stringify(embedValues(settings))} settings={settings} onSaved={setSaved} />
}

export default WhatsAppSignupTab
