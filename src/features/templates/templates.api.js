// =============================================================
// Message templates API – MOCK for now (no templates endpoints yet)
// -------------------------------------------------------------
// Same idea as calls.api.js: the signatures the pages need, resolving with
// mock data. Swap the bodies for api.get / api.post later.
//   getTemplates()           → { templates, accounts }
//   saveTemplate(template)   → the saved template (new ones get an id)
//   deleteTemplate(id)
// "Submit for review" saves with status 'pending' – Meta's answer would come
// back later from the API (decision M-08: stays Pending in the mock).
// =============================================================
import { CHANNEL_ACCOUNTS } from '@/features/contacts/contacts.mock'
import { TEMPLATES } from './templates.mock'

const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 150))

export async function getTemplates() {
  return respond({ templates: TEMPLATES, accounts: CHANNEL_ACCOUNTS.filter((account) => account.platform === 'whatsapp') })
}

export async function saveTemplate(template) {
  return respond({ ...template, id: template.id ?? crypto.randomUUID() })
}

export async function deleteTemplate() {
  return respond(null)
}
