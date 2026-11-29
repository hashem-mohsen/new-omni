// =============================================================
// useContactForm – values + validation of the Add / Edit contact form
//   const form = useContactForm(initialValues, { contacts, exceptId, phoneRequired })
// Validation (decision GAP-23): names required, phone (required on Add) must
// be valid and not used by another contact, email optional but must be valid
// when filled. Errors show once a field was left, or all at once on the
// first submit attempt (the button is only disabled after that attempt);
// the duplicate-number error shows right away.
// =============================================================
import { useState } from 'react'
import { isValidPhoneNumber } from 'react-phone-number-input/input'
import { findDuplicate, isValidEmail } from './contacts.utils'

// phoneRequired: false when editing a contact that never had a number
// (Instagram / Messenger users) – the field may then stay empty.
export function useContactForm(initial, { contacts, exceptId, phoneRequired = true }) {
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const duplicate = findDuplicate(contacts, values.phone, exceptId)
  const errors = {
    firstName: !values.firstName.trim() ? 'required' : null,
    lastName: !values.lastName.trim() ? 'required' : null,
    phone: !values.phone ? (phoneRequired ? 'required' : null) : !isValidPhoneNumber(values.phone) ? 'invalid' : duplicate ? 'duplicate' : null,
    email: values.email.trim() && !isValidEmail(values.email) ? 'invalid' : null,
  }
  const valid = Object.values(errors).every((error) => !error)
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)

  // Visible error for a field (duplicate always shows)
  const shown = (field) =>
    (touched[field] || submitted || (field === 'phone' && errors.phone === 'duplicate')) && errors[field]

  return {
    values,
    errors,
    valid,
    dirty,
    duplicate,
    phoneRequired,
    submitted,
    shown,
    set: (field) => (value) => setValues((current) => ({ ...current, [field]: value })),
    touch: (field) => () => setTouched((current) => ({ ...current, [field]: true })),
    submit: () => setSubmitted(true),
  }
}
