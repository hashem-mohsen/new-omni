// =============================================================
// Flow templates – helpers for the list, the preview diagram and "New template"
//   TEMPLATE_TYPES            'wa_chatbot' | 'webhook_automation' (the API's `source`)
//   TEMPLATE_TABS             'all' + the types
//   countByType(templates)    → { all, wa_chatbot, webhook_automation }
//   filterTemplates(list, { type, query })   tab + search (title, description)
//   stepCount(flow)           every node, the trigger included (Figma "6 steps")
//   checkFlowJson(text)       → { ok: true, flow, steps } | { ok: false, reason, line? }
//                             reason: 'syntax' | 'missingComma' | 'notObject' | 'noNodes'
// =============================================================

export const TEMPLATE_TYPES = ['wa_chatbot', 'webhook_automation']
export const TEMPLATE_TABS = ['all', ...TEMPLATE_TYPES]

export const TYPE_ICONS = { wa_chatbot: 'bot', webhook_automation: 'webhook' }

export function countByType(templates) {
  const counts = { all: templates.length }
  for (const type of TEMPLATE_TYPES) counts[type] = templates.filter((template) => template.source === type).length
  return counts
}

export function filterTemplates(templates, { type = 'all', query = '' } = {}) {
  const search = query.trim().toLowerCase()
  return templates.filter((template) => {
    if (type !== 'all' && template.source !== type) return false
    if (!search) return true
    return template.title.toLowerCase().includes(search) || template.description.toLowerCase().includes(search)
  })
}

export const stepCount = (flow) => flow.nodes.length

// 1-based line of a character position
const lineAt = (text, position) => text.slice(0, position).split('\n').length

// The browser's JSON error carries the position ("… at position 123" or
// "(line 7 column 5)"). A missing comma is reported at the next value, so
// it is pinned to the end of the line before it.
export function checkFlowJson(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    const message = String(error?.message ?? '')
    const lineMatch = message.match(/line (\d+)/i)
    const positionMatch = message.match(/position (\d+)/i)
    let position = positionMatch ? Number(positionMatch[1]) : null
    let line = lineMatch ? Number(lineMatch[1]) : position !== null ? lineAt(text, position) : null
    const missingComma = /expected ','|expected ',' or/i.test(message)
    if (missingComma && position !== null) {
      position -= 1
      while (position > 0 && /\s/.test(text[position])) position -= 1
      line = lineAt(text, position + 1)
    }
    return { ok: false, reason: missingComma ? 'missingComma' : 'syntax', line }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, reason: 'notObject' }
  if (!Array.isArray(parsed.nodes)) return { ok: false, reason: 'noNodes' }
  const flow = { ...parsed, edges: Array.isArray(parsed.edges) ? parsed.edges : [] }
  return { ok: true, flow, steps: parsed.nodes.length }
}
