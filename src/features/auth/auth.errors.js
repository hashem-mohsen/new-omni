// =============================================================
// Request error → what the auth screens show (GAP-017)
//   requestErrorKey(error, 'wrongPassword')
//     → { key: 'network' }            can't reach the server
//     → { key: 'generic' }            server error (5xx) without a message
//     → { key: fallbackKey }          rejected request with a Figma copy
//     → { message: error.message }    rejected request, backend text
// Pass fallbackKey = null to show the backend `msg` instead.
// =============================================================
export function requestErrorKey(error, fallbackKey = null) {
  if (!error?.status) return { key: 'network' }
  if (error.status >= 500) return error.message ? { message: error.message } : { key: 'generic' }
  if (fallbackKey) return { key: fallbackKey }
  return error.message ? { message: error.message } : { key: 'generic' }
}
