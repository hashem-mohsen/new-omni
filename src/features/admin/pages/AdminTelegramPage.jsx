// =============================================================
// Admin Channels › Telegram – /admin/channels/telegram
// (Figma "Channels · Telegram — Not set up / Default / Error / Saved")
//   <TopBar /> Admin / Channels / Telegram · [Save changes] (enabled once something changed)
//   (errors) red banner "Couldn't save Telegram settings – The API ID must be numbers only."
//   left (fill):  API credentials [Open my.telegram.org ↗]
//                 API ID * (🔑, numbers only) · API hash * (👁, 32 characters)
//   right (340):  Status (Configured / Incomplete / Not set up) · Setup guide (3 steps)
// Data: get_tele_config; Save → update_tele_config { teleAppId, teleHash }
// → toast "Telegram settings saved". Leaving with unsaved changes asks first.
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
import { ChannelFrame, ChannelStatusCard, SecretToggle, SetupStepsCard } from '../components/ChannelParts'
import { getTelegramConfig, saveTelegramConfig } from '../admin.api'

const TELEGRAM_URL = 'https://my.telegram.org'
// Telegram API hashes are 32 characters
const HASH_LENGTH = 32

// → { apiId?: key, apiHash?: key } – keys under admin.telegram.errors
function credentialErrors({ apiId, apiHash }) {
  const errors = {}
  if (!apiId.trim()) errors.apiId = 'apiIdRequired'
  else if (!/^\d+$/.test(apiId.trim())) errors.apiId = 'apiIdNumbers'
  if (!apiHash.trim()) errors.apiHash = 'hashRequired'
  else if (apiHash.trim().length !== HASH_LENGTH) errors.apiHash = 'hashLength'
  return errors
}

function statusOf(values) {
  if (!values.apiId.trim() && !values.apiHash.trim()) return 'notSetUp'
  return Object.keys(credentialErrors(values)).length ? 'incomplete' : 'configured'
}

function TelegramForm({ config, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const initial = { apiId: config.apiId, apiHash: config.apiHash }
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? credentialErrors(values) : {}
  const firstError = errors.apiId ?? errors.apiHash
  const status = statusOf(initial)

  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.telegram.errors.${errors[id]}`, { count: HASH_LENGTH })}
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
      const next = { apiId: values.apiId.trim(), apiHash: values.apiHash.trim() }
      await saveTelegramConfig(next)
      toast(t('admin.telegram.saved'))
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
      title={t('admin.telegram.title')}
      subtitle={t('admin.telegram.subtitle')}
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {(firstError || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.telegram.errors.title')}>
          {saveError ?? t(`admin.telegram.errors.banner.${firstError}`, { count: HASH_LENGTH })}
        </Notice>
      )}

      <div className="omni-admin-whatsapp__layout">
        <div className="omni-admin-whatsapp__main">
          <Panel className="omni-admin-card omni-admin-whatsapp__card">
            <header className="omni-admin-telegram__header">
              <div>
                <h2 className="omni-admin-plan-form__title">{t('admin.telegram.credentials')}</h2>
                <p className="omni-admin-plan-form__subtitle">{t('admin.telegram.credentialsHint')}</p>
              </div>
              <a className="omni-admin-telegram__open" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
                {t('admin.telegram.open')}
                <Icon name="external-link" size={13} />
              </a>
            </header>
            <FormField label={t('admin.telegram.apiId')} required error={fieldError('apiId')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-describedby={describedBy}
                  aria-invalid={errors.apiId ? true : undefined}
                  prefix={<Icon name="key" size={15} className="omni-admin-instagram__key" />}
                  placeholder={t('admin.telegram.apiIdPlaceholder')}
                  value={values.apiId}
                  onChange={change('apiId')}
                />
              )}
            </FormField>
            <FormField label={t('admin.telegram.apiHash')} required hint={t('admin.instagram.secretHint')} error={fieldError('apiHash')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  dir="ltr"
                  type={shown ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby={describedBy}
                  aria-invalid={errors.apiHash ? true : undefined}
                  placeholder={t('admin.telegram.hashPlaceholder', { count: HASH_LENGTH })}
                  value={values.apiHash}
                  onChange={change('apiHash')}
                  suffix={<SecretToggle visible={shown} onToggle={() => setShown((value) => !value)} />}
                />
              )}
            </FormField>
          </Panel>
        </div>

        <aside className="omni-admin-whatsapp__side">
          <ChannelStatusCard state={status} text={t(`admin.telegram.status.${status}`)} />
          <SetupStepsCard
            title={t('admin.channels.steps.guide')}
            link={null}
            steps={[1, 2, 3].map((step) => ({ title: t(`admin.telegram.steps.step${step}.title`), text: t(`admin.telegram.steps.step${step}.text`) }))}
          />
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </ChannelFrame>
  )
}

function AdminTelegramPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getTelegramConfig)
  // The last saved config – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const config = saved ?? data

  if (!config) {
    return (
      <ChannelFrame title={t('admin.telegram.title')} subtitle={t('admin.telegram.subtitle')} busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'send'} title={t(error ? 'admin.telegram.loadError' : 'admin.telegram.loading')}>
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
  return <TelegramForm key={`${config.apiId}:${config.apiHash}`} config={config} onSaved={setSaved} />
}

export default AdminTelegramPage
