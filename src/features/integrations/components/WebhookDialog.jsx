// =============================================================
// <WebhookDialog /> – Figma "Integrations — Add webhook" (also Edit, I-25)
//   540 wide · "OMNI sends a POST request to your endpoint when these events happen."
//   Endpoint URL * (must start with https://, I-21)
//   Send these events: checkbox cards (radius 10; picked #F5F7FC) – at least one
//   Signing secret: read-only box (#F7F8FA) "whsec_••••" · Copy
//   "Use it to verify that requests come from OMNI."
//   Cancel · Add webhook | Save changes
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import FormField, { FieldError, FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import { WEBHOOK_EVENTS } from '../integrations.mock'
import { newWebhookSecret, saveWebhook } from '../integrations.api'
import { isHttpsUrl } from '../integrations.utils'
import CopyButton from './CopyButton'

const DEFAULT_EVENTS = ['newConversation', 'contactCreated', 'formSubmitted']

function WebhookDialog({ webhook, onSaved, onClose }) {
  const { t } = useTranslation()
  const editing = Boolean(webhook)
  const [url, setUrl] = useState(webhook?.url ?? '')
  const [events, setEvents] = useState(webhook?.events ?? DEFAULT_EVENTS)
  const [secret] = useState(() => webhook?.secret ?? newWebhookSecret())
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)

  const urlError = !url.trim() ? 'required' : !isHttpsUrl(url.trim()) ? 'https' : null
  const eventsError = events.length ? null : 'events'

  // Keep the events in the list order
  const toggle = (id, checked) =>
    setEvents((current) => (checked ? WEBHOOK_EVENTS.filter((item) => item === id || current.includes(item)) : current.filter((item) => item !== id)))

  const submit = async () => {
    setAttempted(true)
    if (urlError || eventsError) return
    setSaving(true)
    try {
      onSaved(await saveWebhook({ id: webhook?.id, url: url.trim(), events, secret }), { editing })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-int-dialog--webhook"
      title={t(editing ? 'integrations.webhooks.editTitle' : 'integrations.webhooks.addTitle')}
      subtitle={t('integrations.webhooks.dialogSubtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving}>
            {t(editing ? 'integrations.settings.saveChanges' : 'integrations.webhooks.add')}
          </Button>
        </>
      }
    >
      <FormField label={t('integrations.webhooks.endpointUrl')} required error={attempted && urlError ? t(`integrations.errors.${urlError}`) : undefined}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={(attempted && Boolean(urlError)) || undefined}
            type="url"
            dir="ltr"
            placeholder="https://"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        )}
      </FormField>

      <fieldset className="omni-int-events">
        <FieldLabel as="legend">{t('integrations.webhooks.sendEvents')}</FieldLabel>
        {WEBHOOK_EVENTS.map((id) => (
          <ChoiceCard
            key={id}
            type="checkbox"
            checked={events.includes(id)}
            onChange={(checked) => toggle(id, checked)}
            title={t(`integrations.events.${id}.title`)}
            description={t(`integrations.events.${id}.text`)}
          />
        ))}
        {attempted && eventsError && <FieldError>{t('integrations.errors.events')}</FieldError>}
      </fieldset>

      <div className="omni-int-signing">
        <FieldLabel>{t('integrations.webhooks.signingSecret')}</FieldLabel>
        <div className="omni-int-secret omni-int-secret--light">
          <code dir="ltr">{`${secret.slice(0, 6)}${'•'.repeat(12)}`}</code>
          <CopyButton value={secret} label={t('integrations.webhooks.copySecret')} />
        </div>
        <p className="omni-int-hint">{t('integrations.webhooks.signingHint')}</p>
      </div>
    </Modal>
  )
}

export default WebhookDialog
