// =============================================================
// <CreateRoleDialog /> – Figma "Settings — Roles · Create role"
//   Role name * · Description (optional) · Copy permissions from (a role)
//   "Continue to permissions" → /settings/roles/new with the copied
//   permissions; nothing is saved until "Save role" there (S-15)
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { roleNameError } from '../settings.utils'

function CreateRoleDialog({ roles, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const sources = roles.filter((role) => !role.locked)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [copyFrom, setCopyFrom] = useState(sources.find((role) => role.id === 'supervisor')?.id ?? sources[0]?.id)
  const [attempted, setAttempted] = useState(false)

  const errorCode = roleNameError(name, roles)
  const shownError = errorCode && (errorCode === 'duplicate' || attempted) ? errorCode : null

  const submit = () => {
    setAttempted(true)
    if (errorCode) return
    navigate('/settings/roles/new', { state: { name: name.trim(), description: description.trim(), copyFrom } })
  }

  return (
    <Modal
      variant="plain"
      className="omni-settings-dialog"
      title={t('settings.roles.createTitle')}
      subtitle={t('settings.roles.createSubtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" disabled={errorCode === 'duplicate'}>
            {t('settings.roles.continue')}
          </Button>
        </>
      }
    >
      <FormField label={t('settings.roles.name')} required error={shownError ? t(`settings.errors.${shownError === 'duplicate' ? 'roleDuplicate' : shownError}`, { name: name.trim() }) : undefined}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} dir="auto" value={name} placeholder={t('settings.roles.namePlaceholder')} onChange={(event) => setName(event.target.value)} />
        )}
      </FormField>
      <FormField label={t('settings.roles.description')} optional={t('settings.optional')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} dir="auto" value={description} onChange={(event) => setDescription(event.target.value)} />
        )}
      </FormField>
      <FormField label={t('settings.roles.copyFrom')} hint={t('settings.roles.copyHint')}>
        {(id) => <Select id={id} label={t('settings.roles.copyFrom')} value={copyFrom} options={sources.map((role) => ({ value: role.id, label: role.name }))} onChange={setCopyFrom} />}
      </FormField>
    </Modal>
  )
}

export default CreateRoleDialog
