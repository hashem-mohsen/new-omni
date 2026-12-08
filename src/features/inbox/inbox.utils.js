// =============================================================
// Inbox helpers – pure functions (no React), easy to test / reuse.
// =============================================================
export function isToday(date) {
  return new Date(date).toDateString() === new Date().toDateString()
}

// Whole minutes since an ISO date (never negative)
export const minutesSince = (iso) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000))

// List preview of the last message: its text / file name / caption, else a
// label for the type (inbox.preview.<type>, e.g. image → "Photo").
// Messages we sent get "You: …".
export function previewText(preview, t) {
  if (!preview) return ''
  const text = preview.text || t(`inbox.preview.${preview.type}`, { defaultValue: t('inbox.preview.other') })
  return preview.from === 'agent' ? t('inbox.you', { text }) : text
}

// 0 → "now", 8 → "8m", 180 → "3h", 2900 → "2d"
export function timeAgo(minutes, t) {
  if (minutes < 1) return t('inbox.time.now')
  if (minutes < 60) return t('inbox.time.minutes', { count: minutes })
  if (minutes < 60 * 24) return t('inbox.time.hours', { count: Math.floor(minutes / 60) })
  return t('inbox.time.days', { count: Math.floor(minutes / 1440) })
}

// 18 → "0:18"
export const formatDuration = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
