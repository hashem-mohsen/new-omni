// =============================================================
// WhatsApp forms API – MOCK for now (no forms endpoints yet)
// -------------------------------------------------------------
// Same idea as calls.api.js. Swap the bodies for api.get / api.post later.
//   getForms()          → { forms, submissions, accounts }
//   saveForm(form)      → the saved form (new ones get an id)
//   deleteForm(id)
//   syncForm(id)        → resolves when Meta accepted the form (the dialog
//                         steps are timed on the page side – W-08)
// =============================================================
import { CHANNEL_ACCOUNTS } from '@/features/contacts/contacts.mock'
import { FORMS, SUBMISSIONS } from './forms.mock'

const respond = (value, delay = 150) => new Promise((resolve) => setTimeout(() => resolve(value), delay))

export async function getForms() {
  return respond({ forms: FORMS, submissions: SUBMISSIONS, accounts: CHANNEL_ACCOUNTS.filter((account) => account.platform === 'whatsapp') })
}

export async function saveForm(form) {
  return respond({ ...form, id: form.id ?? crypto.randomUUID() })
}

export async function deleteForm() {
  return respond(null)
}

export async function syncForm() {
  return respond(null)
}
