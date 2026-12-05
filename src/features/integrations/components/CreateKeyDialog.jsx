// =============================================================
// <CreateKeyDialog /> – "Create API key" (no Figma, decision I-03)
//   Name (required) · Description (optional – the grey line under the name
//   in the table, e.g. "Server-to-server"). No permission scopes.
//   Create key → <KeyCreatedDialog /> shows the full key once.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { createApiKey } from '../integrations.api'

function CreateKeyDialog({ onCreated, onClose }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const error = attempted && !name.trim() ? t('integrations.errors.required') : undefined

  const submit = async () => {
    setAttempted(true)
    if (!name.trim()) return
    setSaving(true)
    try {
      onCreated(await createApiKey({ name: name.trim(), description: description.trim() }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-int-dialog--key"
      title={t('integrations.keys.createTitle')}
      subtitle={t('integrations.keys.createSubtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving}>
            {t('integrations.keys.createSubmit')}
          </Button>
        </>
      }
    >
      <FormField label={t('integrations.fields.name')} required error={error}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} dir="auto" value={name} placeholder={t('integrations.keys.namePlaceholder')} onChange={(event) => setName(event.target.value)} />
        )}
      </FormField>
      <FormField label={t('integrations.fields.description')} optional={t('integrations.optional')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            dir="auto"
            value={description}
            placeholder={t('integrations.keys.descriptionPlaceholder')}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </FormField>
    </Modal>
  )
}

export default CreateKeyDialog
