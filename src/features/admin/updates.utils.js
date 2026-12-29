// =============================================================
// Settings › Updates – helpers
//   compareVersions(a, b)       -1 / 0 / 1 – "6.1.0" vs "6.2.0", "2.9" vs "2.10"
//   parseChangelogDate(text)    "4 May 2026" / "19 Apr. 2025" / "29 June 2025"
//                                → ms, or null (shown as written, GAP-U05)
//   changeLines(changes)        [{ kind: 'item' | 'heading', parts }] – "-" lines
//                                dropped, "👉🏻 …" lines become headings,
//                                parts = [{ text, bold }] from **bold** (GAP-U03)
//   VISIBLE_VERSIONS            6 before "Show older versions" (GAP-U04)
// =============================================================

export const VISIBLE_VERSIONS = 6

export function compareVersions(a, b) {
  const left = String(a).split('.').map((part) => Number.parseInt(part, 10) || 0)
  const right = String(b).split('.').map((part) => Number.parseInt(part, 10) || 0)
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0)
    if (diff) return diff > 0 ? 1 : -1
  }
  return 0
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

export function parseChangelogDate(text) {
  const match = String(text).trim().match(/^(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})$/)
  if (!match) return null
  const month = MONTHS.indexOf(match[2].slice(0, 3).toLowerCase())
  if (month < 0) return null
  return new Date(Number(match[3]), month, Number(match[1])).getTime()
}

// "Fixed a **circular dependency** issue" → [{ text, bold: false }, { text: 'circular dependency', bold: true }, …]
function boldParts(text) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith('**') && part.endsWith('**') && part.length > 4 ? { text: part.slice(2, -2), bold: true } : { text: part, bold: false }))
}

const HEADING = /^👉\S*\s*/u

export function changeLines(changes) {
  return changes
    .map((line) => line.trim())
    .filter((line) => line && line !== '-')
    .map((line) => (HEADING.test(line) ? { kind: 'heading', parts: boldParts(line.replace(HEADING, '')) } : { kind: 'item', parts: boldParts(line) }))
}
