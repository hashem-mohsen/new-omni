// =============================================================
// <RenameDialog /> – Figma "Channels — Rename channel"
//   440 wide · "Rename channel" / "The name your team sees in the inbox,
//   filters and campaigns." · Channel name (42px, radius 10) · "Customers
//   don't see this name." · Cancel · Save
// Required, max 60 characters (C-21). Save is blocked after the first try
// while the name is invalid (same as the other forms).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { renameChannel } from '../channels.api'
import { NAME_MAX, nameError } from '../channels.utils'

function RenameDialog({ channel, onSaved, onClose }) {
  const { t } = useTranslation()
  const [name, setName] = useState(channel.name)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState(null)
  const error = attempted ? nameError(name) : null

  const save = async () => {
    setAttempted(true)
    if (nameError(name)) return
    setSaving(true)
    setServerError(null)
    try {
      onSaved(await renameChannel(channel, name.trim()))
    } catch (failure) {
      setServerError(failure)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog omni-ch-dialog--sm"
      title={t('channels.rename.title')}
      subtitle={t('channels.rename.subtitle')}
      initialFocus="input"
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving} disabled={Boolean(error)}>
            {t('channels.rename.save')}
          </Button>
        </>
      }
    >
      <FormField label={t('channels.rename.label')} hint={t('channels.rename.hint')} error={error ? t(`channels.errors.${error}`, { max: NAME_MAX }) : serverError?.message}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(error) || undefined}
            dir="auto"
            maxLength={NAME_MAX + 20}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </FormField>
    </Modal>
  )
}

export default RenameDialog
