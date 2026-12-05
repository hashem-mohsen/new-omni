// =============================================================
// <SalesDialog /> – Figma "Settings — Subscription · Talk to sales"
//   "Tell us what you need — we'll get back to you by email."
//   Name · Work email (filled from the signed-in user) · Interested in ·
//   Team size · Message (optional) · Cancel · Send request (S-23)
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import { useSession } from '@/shared/session/sessionStore'
import { CURRENT_USER, SALES_TOPICS, TEAM_SIZES } from '../settings.mock'
import { sendSalesRequest } from '../settings.api'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SalesDialog({ topic, onSent, onClose }) {
  const { t } = useTranslation()
  const { user } = useSession()
  const [values, setValues] = useState({
    name: user?.name ?? CURRENT_USER.name,
    email: user?.email ?? CURRENT_USER.email,
    topic,
    teamSize: '25-50',
    message: '',
  })
  const [attempted, setAttempted] = useState(false)
  const [sending, setSending] = useState(false)
  const set = (field) => (value) => setValues((current) => ({ ...current, [field]: value }))

  const errors = {}
  if (!values.name.trim()) errors.name = 'required'
  if (!values.email.trim()) errors.email = 'required'
  else if (!EMAIL.test(values.email.trim())) errors.email = 'email'
  const error = (field) => (attempted && errors[field] ? t(`settings.errors.${errors[field]}`) : undefined)

  const submit = async () => {
    setAttempted(true)
    if (Object.keys(errors).length) return
    setSending(true)
    try {
      await sendSalesRequest(values)
      onSent()
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-settings-dialog omni-settings-dialog--sales"
      title={t('settings.sales.title')}
      subtitle={t('settings.sales.subtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={sending}>
            {t('settings.sales.send')}
          </Button>
        </>
      }
    >
      <div className="omni-settings__grid">
        <FormField label={t('settings.sales.name')} error={error('name')}>
          {(id, describedBy) => <TextInput id={id} aria-describedby={describedBy} dir="auto" value={values.name} onChange={(event) => set('name')(event.target.value)} />}
        </FormField>
        <FormField label={t('settings.sales.email')} error={error('email')}>
          {(id, describedBy) => (
            <TextInput id={id} aria-describedby={describedBy} type="email" dir="ltr" value={values.email} onChange={(event) => set('email')(event.target.value)} />
          )}
        </FormField>
      </div>
      <FormField label={t('settings.sales.topic')}>
        {(id) => (
          <Select id={id} label={t('settings.sales.topic')} value={values.topic} options={SALES_TOPICS.map((value) => ({ value, label: t(`settings.sales.topics.${value}`) }))} onChange={set('topic')} />
        )}
      </FormField>
      <FormField label={t('settings.sales.teamSize')}>
        {(id) => (
          <Select id={id} label={t('settings.sales.teamSize')} value={values.teamSize} options={TEAM_SIZES.map((value) => ({ value, label: t(`settings.sales.sizes.${value}`) }))} onChange={set('teamSize')} />
        )}
      </FormField>
      <FormField label={t('settings.sales.message')} optional={t('settings.optional')}>
        {(id, describedBy) => <TextArea id={id} aria-describedby={describedBy} dir="auto" rows={3} value={values.message} onChange={(event) => set('message')(event.target.value)} />}
      </FormField>
    </Modal>
  )
}

export default SalesDialog
