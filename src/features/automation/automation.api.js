// =============================================================
// Automation API – MOCK for now (no automation endpoints yet)
// -------------------------------------------------------------
// Same idea as calls.api.js: the signatures the pages need, resolving with
// mock data. Swap the bodies for api.get / api.post later.
//   getAutomation()            → { flows, chatbots, rules, templates, numbers,
//                                  igAccounts, posts, sheetsAccounts, spreadsheets, fields }
//   saveItem(kind, item)       → the saved item (new ones get an id)
//                                kind: 'flows' | 'chatbots' | 'rules'
//   deleteItem(kind, id)
//   generateDraft(kind, prompt) → a canvas tree built from the description
//                                (mock: always the Figma example)
// =============================================================
import {
  CHATBOTS,
  FIELDS,
  FLOWS,
  IG_ACCOUNTS,
  NUMBERS,
  POSTS,
  RULES,
  SHEETS_ACCOUNTS,
  SPREADSHEETS,
  TEMPLATES,
  leadRoutingTree,
  welcomeMenuTree,
} from './automation.mock'

const respond = (value, delay = 150) => new Promise((resolve) => setTimeout(() => resolve(value), delay))

export async function getAutomation() {
  return respond({
    flows: FLOWS,
    chatbots: CHATBOTS,
    rules: RULES,
    templates: TEMPLATES,
    numbers: NUMBERS,
    igAccounts: IG_ACCOUNTS,
    posts: POSTS,
    sheetsAccounts: SHEETS_ACCOUNTS,
    spreadsheets: SPREADSHEETS,
    fields: FIELDS,
  })
}

export async function saveItem(kind, item) {
  return respond({ ...item, id: item.id ?? crypto.randomUUID() })
}

export async function deleteItem() {
  return respond(null)
}

export async function generateDraft(kind) {
  return respond(kind === 'chatbots' ? welcomeMenuTree({ ai: true }) : leadRoutingTree({ ai: true }), 1200)
}
