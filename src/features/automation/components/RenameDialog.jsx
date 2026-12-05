// =============================================================
// <RenameDialog /> – rename a flow / chatbot (decision GAP-05, no Figma)
//   <RenameDialog title="Rename flow" name={flow.name} onSave={save} onClose={close} />
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'

function RenameDialog({ title, name, onSave, onClose }) {
  const { t } = useTranslation()
  const [value, setValue] = useState(name)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const error = attempted && !value.trim() ? t('automation.rename.required') : undefined

  const submit = async () => {
    setAttempted(true)
    if (!value.trim()) return
    setSaving(true)
    try {
      await onSave(value.trim())
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      title={title}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving}>
            {t('automation.rename.save')}
          </Button>
        </>
      }
    >
      <FormField label={t('automation.rename.label')} error={error}>
        {(id, describedBy) => <TextInput id={id} aria-describedby={describedBy} dir="auto" value={value} onChange={(event) => setValue(event.target.value)} />}
      </FormField>
    </Modal>
  )
}

export default RenameDialog
