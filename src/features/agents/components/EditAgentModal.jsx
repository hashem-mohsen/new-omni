// =============================================================
// "Edit agent details" (Figma) – name + phone are editable;
// the email is the agent's login, so it is shown locked.
// Changing the phone shows a "Changed" tag and the previous number.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { isValidPhone } from '../agents.utils'

function EditAgentModal({ agent, accountCount, onClose, onSave }) {
  const { t } = useTranslation()
  const [name, setName] = useState(agent.name)
  const [phone, setPhone] = useState(agent.phone)

  const phoneChanged = phone.trim() !== agent.phone
  const nameError = !name.trim() && t('agents.edit.nameRequired')
  const phoneError = !isValidPhone(phone) && t('agents.edit.phoneInvalid')
  const dirty = phoneChanged || name.trim() !== agent.name
  const canSave = dirty && !nameError && !phoneError

  const save = () => canSave && onSave({ name: name.trim(), phone: phone.trim() })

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
            onChange={(event) => setName(event.target.value)}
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
            onChange={(event) => setPhone(event.target.value)}
          />
        )}
      </FormField>
    </Modal>
  )
}

export default EditAgentModal
