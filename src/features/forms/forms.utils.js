// =============================================================
// WhatsApp forms – helpers (no React)
// =============================================================

export const TABS = ['all', 'synced', 'notSynced']
export const SUBMISSION_TABS = ['all', 'today', 'week']
export const FIELD_TYPES = ['short', 'long', 'phone', 'email', 'dropdown', 'choice', 'date']
export const STATUS_TONES = { synced: 'green', notSynced: 'neutral', draft: 'neutral' }
export const SUBMIT_MAX = 30
export const NAME_MAX = 60

export const hasOptions = (type) => type === 'dropdown' || type === 'choice'

export const findById = (list, id) => list.find((item) => item.id === id) ?? null

export const newField = (type) => ({
  id: crypto.randomUUID(),
  type,
  label: '',
  placeholder: type === 'phone' ? '+20' : '',
  required: true,
  options: hasOptions(type) ? ['', ''] : [],
})

export const emptyForm = (accountId = '', submitLabel = '') => ({
  name: '',
  accountId,
  status: 'draft',
  submitLabel,
  fields: [],
})

// Duplicate – a saved, not synced copy "Delivery address (copy)"
export const copyForm = (form, suffix) => ({
  name: `${form.name} ${suffix}`.slice(0, NAME_MAX),
  accountId: form.accountId,
  status: 'notSynced',
  submitLabel: form.submitLabel,
  fields: form.fields.map((item) => ({ ...item, id: crypto.randomUUID(), options: [...item.options] })),
})

// The field that holds the customer's name (shown as "Contact" in Submissions)
export const nameField = (form) => form.fields.find((item) => item.type === 'short' && /name/i.test(item.label) && !/company/i.test(item.label)) ?? null

// Submissions table: the first 3 fields after the name (W-13)
export const submissionFields = (form) => {
  const name = nameField(form)
  return form.fields.filter((item) => item.id !== name?.id).slice(0, 3)
}

export const matchesQuery = (form, query) => {
  const text = query.trim().toLowerCase()
  return !text || form.name.toLowerCase().includes(text) || form.fields.some((item) => item.label.toLowerCase().includes(text))
}

export const matchesSubmission = (submission, query) => {
  const text = query.trim().toLowerCase()
  if (!text) return true
  const digits = text.replace(/\D/g, '')
  return submission.contact.toLowerCase().includes(text) || (digits.length > 0 && submission.phone.replace(/\D/g, '').includes(digits))
}

// Problems that block "Save & sync with Meta" (all) or "Save draft" (name only)
//   { name, account, fields: 'none', fieldErrors: { [id]: 'label' | 'options' }, submit }
export function formErrors(form, { draft = false } = {}) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'nameRequired'
  if (draft) return errors

  if (!form.accountId) errors.account = 'accountRequired'
  if (!form.fields.length) errors.fields = 'fieldsRequired'
  const fieldErrors = {}
  form.fields.forEach((item) => {
    if (!item.label.trim()) fieldErrors[item.id] = 'label'
    else if (hasOptions(item.type) && item.options.filter((option) => option.trim()).length < 2) fieldErrors[item.id] = 'options'
  })
  if (Object.keys(fieldErrors).length) errors.fieldErrors = fieldErrors
  if (!form.submitLabel.trim()) errors.submit = 'submitRequired'
  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0

// Today / this week (last 7 days)
export const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()
export const isThisWeek = (iso) => Date.now() - new Date(iso).getTime() < 7 * 24 * 60 * 60 * 1000
