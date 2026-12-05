// =============================================================
// <KeyCreatedDialog /> – Figma "Integrations — API key created (shown once)"
//   540 wide · "API key created" · key name as subtitle
//   amber notice: "Copy this key now. For your security, you won't be able to see it again."
//   key box (#0A1131, radius 10, padding 12 14, gap 10): key · Copy
//   Name (read-only, #F7F8FA – decision I-05) · "I've copied the key"
// =============================================================
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import CopyButton from './CopyButton'

function KeyCreatedDialog({ apiKey, name, onClose }) {
  const { t } = useTranslation()

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-int-dialog--created"
      title={t('integrations.keys.createdTitle')}
      subtitle={name}
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          {t('integrations.keys.copiedConfirm')}
        </Button>
      }
    >
      <Notice tone="warning" className="omni-int-alert">
        {t('integrations.keys.copyNow')}
      </Notice>
      <div className="omni-int-secret">
        <code dir="ltr">{apiKey}</code>
        <CopyButton value={apiKey} label={t('integrations.keys.copyKey')} />
      </div>
      <FormField label={t('integrations.fields.name')}>
        {(id, describedBy) => <TextInput id={id} aria-describedby={describedBy} dir="auto" value={name} readOnly className="omni-int-readonly" />}
      </FormField>
    </Modal>
  )
}

export default KeyCreatedDialog
