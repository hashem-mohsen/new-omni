// =============================================================
// Constants + TEMPORARY mock data for Agent & Channel Management (Figma).
// Agents now come from the API (agents.api.js). makeCustomers stays until
// accounts are connected to the API (Phase B).
// =============================================================

// Agent filter tabs (left column)
export const AGENT_TABS = ['all', 'assigned', 'unassigned', 'custom']

// Channel tabs, in Figma order. `platform` → <PlatformMark>, label: agents.platforms.<id>
export const PLATFORMS = ['whatsapp', 'telegram', 'messenger', 'instagram']

// Accounts shown per page in the 2-column grid (Figma: 6 rows × 2)
export const ACCOUNTS_PER_PAGE = 12
// Customers shown per page in "Dubai · specific customers"
export const CUSTOMERS_PER_PAGE = 8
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

// ---------- Customers inside an account (generated, deterministic) ----------
const FIRST = ['Khalid', 'Omar', 'Layla', 'Ahmed', 'Noor', 'Youssef', 'Hana', 'Tariq', 'Salma', 'Karim', 'Mariam', 'Ziad']
const LAST = ['Al Mansoori', 'Nasser', 'Rahman', 'Saeed', 'Haddad', 'Farouk', 'Khalil', 'Aziz', 'Barakat', 'Hamdan']

// Customers of one account, most recently active first.
// `minutesAgo` drives "2m ago / 1h ago / Yesterday".
export function makeCustomers(account) {
  const seed = Number(account.id.split('-')[1]) || 1
  return Array.from({ length: account.customers }, (_, index) => ({
    id: `${account.id}-c${index + 1}`,
    name: `${FIRST[(index + seed) % FIRST.length]} ${LAST[(index * 3 + seed) % LAST.length]}`,
    phone: `+971 5${index % 10} ${String(221 + ((index * 37) % 700)).padStart(3, '0')} ${String(943 + index * 17).slice(-4)}`,
    minutesAgo: index === 0 ? 2 : index * 47 + seed,
  }))
}
