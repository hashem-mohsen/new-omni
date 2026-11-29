// =============================================================
// Message templates – helpers (no React)
// =============================================================

export const TABS = ['all', 'approved', 'pending', 'rejected']
export const CATEGORIES = ['marketing', 'utility', 'authentication']
export const LANGUAGES = ['en', 'ar']
export const HEADER_TYPES = ['none', 'text', 'image', 'document']
// Button presets (decision M-10) – no URL / phone editing yet
export const BUTTONS = ['none', 'website', 'quickReply', 'call']
export const BUTTON_ICONS = { website: 'external-link', quickReply: 'arrow-left', call: 'calls' }

export const STATUS_TONES = { approved: 'green', pending: 'amber', rejected: 'red', draft: 'neutral' }

// Meta limits (Figma counters 13/512 · 24/60 · 82/1024 · 11/60)
export const LIMITS = { name: 512, header: 60, body: 1024, footer: 60 }

// lowercase letters, numbers and underscores only (M-13)
const NAME_PATTERN = /^[a-z0-9_]+$/
const VARIABLE = /\{\{(\d+)\}\}/g

// Dashboard / Campaigns / … (forms use it too)
export const templatesBreadcrumb = (t, rest = []) => [{ label: t('sidebar.nav.campaigns'), to: '/campaigns' }, ...rest]

export const findById = (list, id) => list.find((item) => item.id === id) ?? null

// "Hi {{1}}, order {{2}}" → [1, 2]
export function variablesOf(text = '') {
  return [...new Set([...text.matchAll(VARIABLE)].map((match) => Number(match[1])))].sort((a, b) => a - b)
}

// Next free number for "+ Add variable"
export const nextVariable = (text) => Math.max(0, ...variablesOf(text)) + 1

// "Hi {{1}}" → [{ text: 'Hi ' }, { text: '{{1}}', variable: 1 }]  (body highlighting)
export function splitVariables(text = '') {
  const parts = []
  let last = 0
  for (const match of text.matchAll(VARIABLE)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) })
    parts.push({ text: match[0], variable: Number(match[1]) })
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

// Preview text – sample values in place of the variables (empty ones stay {{n}})
export const fillSamples = (text = '', samples = {}) => text.replace(VARIABLE, (whole, number) => samples[number]?.trim() || whole)

export const matchesQuery = (template, query) => {
  const text = query.trim().toLowerCase()
  return !text || template.name.toLowerCase().includes(text) || template.body.toLowerCase().includes(text)
}

export const emptyTemplate = (accountId = '') => ({
  name: '',
  category: 'utility',
  language: 'en',
  accountId,
  status: 'draft',
  header: { type: 'none', text: '', file: '' },
  body: '',
  samples: {},
  footer: '',
  button: 'none',
})

// Duplicate (M-05) – a new, unsaved draft "name_copy"
export const copyTemplate = (template) => ({
  ...emptyTemplate(template.accountId),
  category: template.category,
  language: template.language,
  header: { ...template.header },
  body: template.body,
  samples: { ...template.samples },
  footer: template.footer,
  button: template.button,
  name: `${template.name}_copy`.slice(0, LIMITS.name),
})

// Problems that block "Submit for review" (all) or "Save draft" (name only – M-13)
export function templateErrors(template, { draft = false } = {}) {
  const errors = {}
  const name = template.name.trim()
  if (!name) errors.name = 'nameRequired'
  else if (!NAME_PATTERN.test(name)) errors.name = 'nameFormat'
  if (draft) return errors

  if (template.header.type === 'text' && !template.header.text.trim()) errors.header = 'headerRequired'
  if ((template.header.type === 'image' || template.header.type === 'document') && !template.header.file) errors.header = 'fileRequired'
  if (!template.body.trim()) errors.body = 'bodyRequired'
  if (!template.accountId) errors.account = 'accountRequired'
  const missing = variablesOf(template.body).filter((number) => !template.samples[number]?.trim())
  if (missing.length) errors.samples = missing
  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0
