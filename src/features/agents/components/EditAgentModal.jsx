// =============================================================
// "Edit agent details" (Figma) – name + phone are editable;
// the email is the agent's login, so it is shown locked.
// Changing the phone shows a "Changed" tag and the previous number.
// `onSave` returns a promise; when the API rejects, its message shows under
// the field it names (`field`) or in a notice above the button.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Pill from '@/shared/components/Pill/Pill'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { apiErrorText, isValidPhone } from '../agents.utils'

// API field name → form field
const FIELD_FROM_API = { name: 'name', mobile: 'phone' }

function EditAgentModal({ agent, accountCount, onClose, onSave }) {
  const { t } = useTranslation()
  const [name, setName] = useState(agent.name)
  const [phone, setPhone] = useState(agent.phone)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState(null)

  const serverField = serverError ? FIELD_FROM_API[serverError.field] : null
  const serverText = (field) => serverField === field && apiErrorText(serverError, t)

  const phoneChanged = phone.trim() !== agent.phone
  const nameError = (!name.trim() && t('agents.edit.nameRequired')) || serverText('name')
  const phoneError = (!isValidPhone(phone) && t('agents.edit.phoneInvalid')) || serverText('phone')
  const dirty = phoneChanged || name.trim() !== agent.name
  const canSave = dirty && !nameError && !phoneError && !submitting

  const save = async () => {
    if (!canSave) return
    setSubmitting(true)
    setServerError(null)
    try {
      // On success the page closes this modal
      await onSave({ name: name.trim(), phone: phone.trim() })
    } catch (error) {
      setServerError(error)
      setSubmitting(false)
    }
  }
  const edit = (setter) => (event) => {
    setter(event.target.value)
    setServerError(null)
  }

  return (
    <Modal
      size="sm"
      title={t('agents.edit.title')}
      subtitle={t('agents.edit.subtitle', { name: agent.name, count: accountCount })}
      onClose={onClose}
      onSubmit={save}
      footer={
        <Button type="submit" variant="primary" disabled={!canSave}>
          {t('agents.edit.save')}
        </Button>
      }
    >
      <FormField label={t('agents.fields.name')} error={nameError}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(nameError)}
            value={name}
            onChange={edit(setName)}
          />
        )}
      </FormField>

      <FormField label={t('agents.fields.email')} hint={t('agents.edit.emailLocked')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            value={agent.email}
            disabled
            suffix={<Icon name="lock" size={14} />}
          />
        )}
      </FormField>

      <FormField
        label={
          <>
            {t('agents.fields.phone')}{' '}
            {phoneChanged && (
              <Pill size="sm" tone="amber">
                {t('agents.edit.changed')}
              </Pill>
            )}
          </>
        }
        error={phoneError}
        hint={phoneChanged ? t('agents.edit.phoneWas', { phone: agent.phone }) : t('agents.edit.phoneHint')}
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            type="tel"
            dir="ltr"
            aria-describedby={describedBy}
            aria-invalid={Boolean(phoneError)}
            value={phone}
            onChange={edit(setPhone)}
          />
        )}
      </FormField>

      {/* API error that isn't about one field – decision GAP-B03 */}
      {serverError && !serverField && <Notice tone="danger">{apiErrorText(serverError, t)}</Notice>}
    </Modal>
  )
}

export default EditAgentModal
