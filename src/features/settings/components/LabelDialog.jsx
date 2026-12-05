// =============================================================
// <LabelDialog /> – Figma "Create label" / "Create label (error)" / "Edit label"
//   480 wide · Label name * · Color (8 swatches 28px, gap 10 – S-07) ·
//   Description (optional) · Preview chip (create)
//   Edit: grey note "Used on 42 contacts. Renaming updates it everywhere…" (S-28)
//         + "Delete label" on the start side → confirm (Figma "Delete label (confirm)")
// A duplicate name shows the error while typing and disables the button (S-08).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import FormField, { FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import { LABEL_COLORS } from '../settings.mock'
import { deleteLabel, saveLabel } from '../settings.api'
import { LABEL_MAX, labelNameError } from '../settings.utils'
import { LabelChip } from './LabelsSection'

function LabelDialog({ label, labels, onSaved, onDeleted, onClose }) {
  const { t } = useTranslation()
  const editing = Boolean(label)
  const [name, setName] = useState(label?.name ?? '')
  const [color, setColor] = useState(label?.color ?? LABEL_COLORS[0])
  const [description, setDescription] = useState(label?.description ?? '')
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const errorCode = labelNameError(name, labels, label?.id)
  // "Duplicate" / "too long" show while typing; "required" only after a try
  const shownError = errorCode && (errorCode !== 'required' || attempted) ? errorCode : null
  const blocked = errorCode === 'duplicate' || errorCode === 'tooLong'

  const submit = async () => {
    setAttempted(true)
    if (errorCode) return
    setSaving(true)
    try {
      onSaved(await saveLabel({ id: label?.id, name: name.trim(), color, description: description.trim() }), { editing })
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setDeleting(true)
    try {
      await deleteLabel(label.id)
      onDeleted(label)
    } finally {
      setDeleting(false)
    }
  }

  if (confirming) {
    return (
      <ConfirmDialog
        title={t('settings.labels.deleteTitle', { name: label.name })}
        description={t('settings.labels.deleteText', { count: label.usedOn })}
        confirmLabel={t('settings.labels.delete')}
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />
    )
  }

  return (
    <Modal
      variant="plain"
      className="omni-settings-dialog omni-settings-dialog--label"
      title={t(editing ? 'settings.labels.editTitle' : 'settings.labels.createTitle')}
      subtitle={editing ? undefined : t('settings.labels.createSubtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          {editing && (
            <Button variant="link" className="omni-settings-dialog__delete" onClick={() => setConfirming(true)}>
              {t('settings.labels.delete')}
            </Button>
          )}
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving} disabled={blocked}>
            {t(editing ? 'settings.saveChanges' : 'settings.labels.create')}
          </Button>
        </>
      }
    >
      <FormField
        label={t('settings.labels.name')}
        required
        error={shownError ? t(`settings.errors.${shownError === 'duplicate' ? 'labelDuplicate' : shownError}`, { name: name.trim(), max: LABEL_MAX }) : undefined}
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(shownError) || undefined}
            dir="auto"
            value={name}
            maxLength={LABEL_MAX + 10}
            placeholder={t('settings.labels.namePlaceholder')}
            suffix={shownError === 'duplicate' ? <span className="omni-settings__invalid" aria-hidden="true">!</span> : undefined}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </FormField>

      <fieldset className="omni-settings-swatches">
        <FieldLabel as="legend">{t('settings.labels.color')}</FieldLabel>
        <div className="omni-settings-swatches__list">
          {LABEL_COLORS.map((value, index) => (
            <label key={value} className="omni-settings-swatch" style={{ '--omni-swatch': value }}>
              <input type="radio" name="label-color" value={value} checked={color === value} onChange={() => setColor(value)} />
              <span className="visually-hidden">{t('settings.labels.colorN', { n: index + 1 })}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <FormField label={t('settings.labels.description')} optional={t('settings.optional')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            dir="auto"
            value={description}
            placeholder={t('settings.labels.descriptionPlaceholder')}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </FormField>

      {editing
        ? label.usedOn > 0 && <p className="omni-settings__note">{t('settings.labels.usedNote', { count: label.usedOn })}</p>
        : name.trim() &&
          !blocked && (
            <div className="omni-settings-preview">
              <span>{t('settings.labels.preview')}</span>
              <LabelChip name={name.trim()} color={color} />
            </div>
          )}
    </Modal>
  )
}

export default LabelDialog
