// =============================================================
// "Add contact" (Figma "Add contact (filled)" / "(validation error)")
//   520 wide, plain dialog. The first click shows every missing field, then
//   the button stays disabled until they are fixed; "View contact" in the duplicate-number error closes the dialog
//   and opens that contact (decision GAP-23).
// `onSave(values)` returns a promise; the page closes the dialog on success.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import ContactFields from './ContactForm'
import { useContactForm } from '../useContactForm'

function AddContactModal({ store, onClose, onSave, onViewContact }) {
  const { t } = useTranslation()
  const [saving, setSaving] = useState(false)
  const form = useContactForm(
    {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      channelAccountId: store.channelAccounts[0]?.id ?? '',
      labels: [],
      agentId: null,
      note: '',
    },
    { contacts: store.contacts },
  )

  const save = async () => {
    form.submit()
    if (!form.valid || saving) return
    setSaving(true)
    try {
      await onSave(form.values)
    } catch {
      setSaving(false)
    }
  }

  return (
    <Modal
      size="lg"
      variant="plain"
      title={t('contacts.add.title')}
      subtitle={t('contacts.add.subtitle')}
      onClose={onClose}
      onSubmit={save}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={form.submitted && !form.valid} loading={saving}>
            {t('contacts.add.submit')}
          </Button>
        </>
      }
    >
      <ContactFields form={form} store={store} fields={['channel', 'note']} onViewDuplicate={onViewContact} />
    </Modal>
  )
}

export default AddContactModal
