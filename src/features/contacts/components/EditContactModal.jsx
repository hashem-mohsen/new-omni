// =============================================================
// "Edit contact" (Figma "Edit contact") – 520 wide, plain dialog
//   Name · phone · email · labels · assigned agent.
//   "VIP contacts are always routed…" shows while VIP is picked (GAP-25).
//   "Save changes" is enabled once something changed and the form is valid.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import ContactFields from './ContactForm'
import { useContactForm } from '../useContactForm'

function EditContactModal({ contact, store, onClose, onSave, onViewContact }) {
  const { t } = useTranslation()
  const [saving, setSaving] = useState(false)
  const form = useContactForm(
    {
      firstName: contact.firstName,
      lastName: contact.lastName,
      phone: contact.phone ?? '',
      email: contact.email ?? '',
      labels: contact.labels,
      agentId: contact.agentId,
    },
    { contacts: store.contacts, exceptId: contact.id, phoneRequired: Boolean(contact.phone) },
  )

  const save = async () => {
    form.submit()
    if (!form.valid || !form.dirty || saving) return
    setSaving(true)
    try {
      const { values } = form
      await onSave({ ...values, firstName: values.firstName.trim(), lastName: values.lastName.trim(), email: values.email.trim() })
    } catch {
      setSaving(false)
    }
  }

  return (
    <Modal
      size="lg"
      variant="plain"
      title={t('contacts.edit.title')}
      subtitle={t('contacts.edit.subtitle')}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={(form.submitted && !form.valid) || !form.dirty} loading={saving}>
            {t('contacts.edit.submit')}
          </Button>
        </>
      }
    >
      <ContactFields form={form} store={store} fields={['vipHint']} onViewDuplicate={onViewContact} />
    </Modal>
  )
}

export default EditContactModal
