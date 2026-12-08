// =============================================================
// Constants for Agent & Channel Management (Figma). The data itself comes
// from the API (agents.api.js).
// =============================================================

// Agent filter tabs (left column)
export const AGENT_TABS = ['all', 'assigned', 'unassigned', 'custom']

// Channel tabs, in Figma order. `platform` → <PlatformMark>, label: agents.platforms.<id>
export const PLATFORMS = ['whatsapp', 'telegram', 'messenger', 'instagram']

// Accounts shown per page in the 2-column grid (Figma: 6 rows × 2)
export const ACCOUNTS_PER_PAGE = 12
// "Pause channel" reasons – API value → label agents.pause.reasons.<value>.
// Only "unused" is confirmed from the API; the others are assumed (GAP-C27).
export const PAUSE_REASONS = ['unused', 'seasonal', 'moving', 'other']

// Plan limit shown in the invite form
export const MAX_ACCOUNTS_PER_AGENT = 25

// Country codes for the invite form phone field
export const COUNTRY_CODES = [
  { code: '+20', flag: '🇪🇬' },
  { code: '+971', flag: '🇦🇪' },
  { code: '+966', flag: '🇸🇦' },
  { code: '+965', flag: '🇰🇼' },
  { code: '+974', flag: '🇶🇦' },
]
