// =============================================================
// Date-only helpers ("YYYY-MM-DD" strings, local time, no timezone drift)
// -------------------------------------------------------------
//   toISODate(new Date())        → "2026-11-18"
//   fromISODate("2026-11-18")    → Date at local midnight
//   addDays("2026-11-18", 3)     → "2026-11-21"
//   daysBetween(a, b)            → whole days from a to b (b - a)
//   today()                      → today's "YYYY-MM-DD"
// =============================================================

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromISODate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const today = () => toISODate(new Date())

export function addDays(value, days) {
  const date = fromISODate(value)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

// Math.round absorbs the 1-hour jump on daylight-saving days
export const daysBetween = (from, to) => Math.round((fromISODate(to) - fromISODate(from)) / 86_400_000)
