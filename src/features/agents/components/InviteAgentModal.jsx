// =============================================================
// "Invite new agent" (Figma) – they get an email to set a password.
//   Full name* · Work email* (must be unique – it's their login)
//   Phone number* (country code + number) · Account limit (optional, ≤ plan max)
// Errors show after a field is left (blur); "Send invite" stays disabled
// until everything is valid (and while sending). A valid, free email gets a ✓.
// `onInvite` returns a promise; when the API rejects, its message shows under
// the field it names (`field`) or in a notice above the button.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Select from '@/shared/components/Select/Select'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { COUNTRY_CODES, MAX_ACCOUNTS_PER_AGENT } from '../agents.mock'
import { apiErrorText, isValidEmail, isValidPhone } from '../agents.utils'

// API field name → form field
const FIELD_FROM_API = { name: 'name', email: 'email', mobile: 'phone', limit: 'limit' }

function InviteAgentModal({ agents, onClose, onInvite }) {
  const { t } = useTranslation()
  const [values, setValues] = useState({ name: '', email: '', code: COUNTRY_CODES[0].code, phone: '', limit: '' })
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState(null)

  const set = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setServerError(null)
  }
  const blur = (field) => () => setTouched((current) => ({ ...current, [field]: true }))

  const email = values.email.trim().toLowerCase()
  const owner = agents.find((agent) => agent.email.toLowerCase() === email)
  const limit = values.limit === '' ? null : Number(values.limit)

  const errors = {
    name: !values.name.trim() && t('agents.invite.errors.name'),
    email: !isValidEmail(email)
      ? t('agents.invite.errors.email')
      : owner && t('agents.invite.errors.emailTaken', { name: owner.name }),
    phone: !isValidPhone(values.phone) && t('agents.invite.errors.phone'),
    limit:
      limit !== null &&
      !(Number.isInteger(limit) && limit >= 1 && limit <= MAX_ACCOUNTS_PER_AGENT) &&
      t('agents.invite.errors.limit', { max: MAX_ACCOUNTS_PER_AGENT }),
  }
  const valid = !Object.values(errors).some(Boolean)
  const serverField = serverError ? FIELD_FROM_API[serverError.field] : null
  // Duplicate email is shown right away (no need to leave the field)
  const shown = (field) => {
    if ((touched[field] || (field === 'email' && owner)) && errors[field]) return errors[field]
    return serverField === field ? apiErrorText(serverError, t) : false
  }

  const submit = async () => {
    if (!valid) {
      setTouched({ name: true, email: true, phone: true, limit: true })
      return
    }
    if (submitting) return
    setSubmitting(true)
    setServerError(null)
    try {
      // On success the page closes this modal
      await onInvite({ name: values.name.trim(), email, phone: `${values.code} ${values.phone.trim()}`, limit })
    } catch (error) {
      setServerError(error)
      setSubmitting(false)
    }
  }

  return (
    <Modal
      size="sm"
      title={t('agents.invite.title')}
      subtitle={t('agents.invite.subtitle')}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <Button type="submit" variant="primary" disabled={!valid || submitting}>
          {t('agents.invite.send')}
        </Button>
      }
    >
      <FormField label={t('agents.fields.name')} required error={shown('name')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(shown('name'))}
            aria-required="true"
            autoComplete="name"
            placeholder={t('agents.invite.namePlaceholder')}
            value={values.name}
            onChange={set('name')}
            onBlur={blur('name')}
          />
        )}
      </FormField>

      <FormField label={t('agents.fields.workEmail')} required error={shown('email')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            type="email"
            dir="ltr"
            aria-describedby={describedBy}
            aria-invalid={Boolean(shown('email'))}
            aria-required="true"
            autoComplete="email"
            placeholder={t('agents.invite.emailPlaceholder')}
            value={values.email}
            onChange={set('email')}
            onBlur={blur('email')}
            suffix={
              shown('email') ? (
                <Icon name="alert-circle" size={15} className="omni-invite__bad" />
              ) : (
                !errors.email && <Icon name="check-circle" size={15} className="omni-invite__ok" />
              )
            }
          />
        )}
      </FormField>

      <FormField label={t('agents.fields.phone')} required error={shown('phone')}>
        {(id, describedBy) => (
          <div className="omni-invite__phone">
            <Select
              label={t('agents.invite.countryCode')}
              value={values.code}
              onChange={(code) => setValues((current) => ({ ...current, code }))}
              options={COUNTRY_CODES.map((item) => ({ value: item.code, label: item.code, prefix: <span aria-hidden="true">{item.flag}</span> }))}
            />
            <TextInput
              id={id}
              type="tel"
              dir="ltr"
              aria-describedby={describedBy}
              aria-invalid={Boolean(shown('phone'))}
              aria-required="true"
              autoComplete="tel-national"
              placeholder={t('agents.invite.phonePlaceholder')}
              value={values.phone}
              onChange={set('phone')}
              onBlur={blur('phone')}
            />
          </div>
        )}
      </FormField>

      <FormField
        label={t('agents.fields.limit')}
        optional={t('agents.fields.optional')}
        error={shown('limit')}
        hint={t('agents.invite.limitHint', { max: MAX_ACCOUNTS_PER_AGENT })}
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            type="number"
            min={1}
            max={MAX_ACCOUNTS_PER_AGENT}
            inputMode="numeric"
            aria-describedby={describedBy}
            aria-invalid={Boolean(shown('limit'))}
            placeholder="10"
            value={values.limit}
            onChange={set('limit')}
            onBlur={blur('limit')}
            suffix={t('agents.accountsWord', { count: 2 })}
          />
        )}
      </FormField>

      {/* API error that isn't about one field – decision GAP-B03 */}
      {serverError && !serverField && <Notice tone="danger">{apiErrorText(serverError, t)}</Notice>}
    </Modal>
  )
}

export default InviteAgentModal
