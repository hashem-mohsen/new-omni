// =============================================================
// Calls – pure helpers (no React)
// =============================================================
// TopBar breadcrumb after "Dashboard": Calls / <items>
export const callsBreadcrumb = (t, items) => [{ label: t('calls.title'), to: '/calls/logs' }, ...items]

export const LOG_TABS = ['all', 'completed', 'missed', 'failed']
export const FLOW_TABS = ['all', 'active', 'draft']
export const LANGUAGES = ['ar', 'en']
export const STEP_TYPES = ['say', 'ask', 'end']

// Status → <Pill> tone
export const LOG_TONES = { completed: 'green', missed: 'red', failed: 'red' }
export const FLOW_TONES = { active: 'green', draft: 'neutral' }

// 161 → "2:41"
export const formatDuration = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const findById = (list, id) => list.find((item) => item.id === id) ?? null

// Search: caller name or phone (any spacing)
export function matchesLogQuery(log, query) {
  const text = query.trim().toLowerCase()
  if (!text) return true
  const digits = text.replace(/\D/g, '')
  return (log.caller ?? '').toLowerCase().includes(text) || (digits.length > 0 && log.phone.replace(/\D/g, '').includes(digits))
}

export const matchesFlowQuery = (flow, query) => flow.name.toLowerCase().includes(query.trim().toLowerCase())

// Field label by id: the workspace's own fields first, then the catalog
export const fieldLabel = (id, ...lists) => lists.flat().find((field) => field.id === id)?.label ?? ''

// Problems that block activating a flow (decision C-13):
//   number missing · a step without text · a question without "save as"
export function flowIssues(flow) {
  return {
    number: !flow.numberId,
    steps: flow.steps.map((step, index) => ({ index, missingText: !step.text.trim(), missingField: step.type === 'ask' && !step.field }))
      .filter((issue) => issue.missingText || issue.missingField),
  }
}

export const issueCount = (issues) => (issues.number ? 1 : 0) + issues.steps.length

// A copy as draft ("… (copy)"), new step ids (decision C-08)
export function copyFlow(flow, suffix) {
  return {
    ...flow,
    id: undefined,
    name: `${flow.name} ${suffix}`,
    status: 'draft',
    steps: flow.steps.map((step) => ({ ...step, id: crypto.randomUUID() })),
  }
}

// CSV of the shown call logs (decision C-03) – quotes every value
export function toCsv(rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  return rows.map((row) => row.map(escape).join(',')).join('\r\n')
}

export function downloadFile(name, content, type = 'text/csv;charset=utf-8') {
  // BOM so Excel opens Arabic text correctly
  const blob = new Blob(['﻿', content], { type })
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}
