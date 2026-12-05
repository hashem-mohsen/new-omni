// =============================================================
// Date ranges for <DateRangeMenu /> (pure helpers, no React)
// -------------------------------------------------------------
// A range is { preset, start, end } – start / end are "YYYY-MM-DD" (inclusive).
//   presetRange('last30')          → { preset: 'last30', start: '2026-11-02', end: '2026-12-01' }
//   customRange('2026-11-20', '2026-11-30')
//   rangeDays(range)               → 30 (days in the range, both ends included)
//   DEFAULT_DATE_RANGE             → last 30 days
// Presets: today · last7 · last30 · thisMonth · lastMonth (label: topbar.range.presets.<id>)
// =============================================================
import { addDays, daysBetween, toISODate, today } from '@/shared/utils/date'

export const DATE_PRESETS = ['today', 'last7', 'last30', 'thisMonth', 'lastMonth']

export function presetRange(preset, now = today()) {
  const [year, month] = now.split('-').map(Number)
  switch (preset) {
    case 'today':
      return { preset, start: now, end: now }
    case 'last7':
      return { preset, start: addDays(now, -6), end: now }
    case 'thisMonth':
      return { preset, start: toISODate(new Date(year, month - 1, 1)), end: now }
    case 'lastMonth':
      return { preset, start: toISODate(new Date(year, month - 2, 1)), end: toISODate(new Date(year, month - 1, 0)) }
    default:
      return { preset: 'last30', start: addDays(now, -29), end: now }
  }
}

export const customRange = (start, end) => ({ preset: 'custom', start, end })

export const rangeDays = (range) => daysBetween(range.start, range.end) + 1

export const DEFAULT_DATE_RANGE = presetRange('last30')
