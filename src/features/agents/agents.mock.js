// =============================================================
// TEMPORARY mock data for Agent & Channel Management (values from Figma).
// Replace with API data later – only AgentsPage + CustomerPickerModal read it.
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

const CITIES = [
  'Dubai', 'Cairo HQ', 'Alexandria', 'Riyadh', 'Jeddah', 'Abu Dhabi', 'Doha', 'Kuwait City', 'Muscat',
  'Manama', 'Amman', 'Sharjah', 'Giza', 'Mansoura', 'Dammam', 'Al Ain', 'Tanta', 'Luxor', 'Aswan',
  'Hurghada', 'Ras Al Khaimah', 'Fujairah', 'Ajman', 'Medina', 'Mecca', 'Port Said',
]

// Connected accounts. `customers` = size of the account's customer base.
function makeAccounts(platform, prefix, count, address) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index + 1}`,
    platform,
    name: CITIES[index % CITIES.length],
    address: address(index),
    customers: 380 + ((index * 271) % 1300),
    paused: false,
  }))
}

export const ACCOUNTS = [
  ...makeAccounts('whatsapp', 'wa', 26, (i) => `070 4531 ${String(9507 + i * 13).slice(-4)}`),
  ...makeAccounts('telegram', 'tg', 8, (i) => `@nile_${CITIES[i].toLowerCase().replace(/\s+/g, '_')}`),
  ...makeAccounts('messenger', 'fb', 14, (i) => `facebook.com/nile${CITIES[i].toLowerCase().replace(/\s+/g, '')}`),
]

// Agents. `accountIds` = accounts they currently handle; `custom` = invited
// exclusively for this client (the "Custom" tab).
export const AGENTS = [
  { id: 'am', name: 'Arwa Mostafa', email: 'arwa.mostafa@gmail.com', phone: '+20 112 016 2200', accountIds: ['wa-1', 'wa-2', 'wa-3', 'wa-4', 'wa-5', 'tg-1', 'tg-2', 'fb-1', 'fb-2'] },
  { id: 'jb', name: 'Jerome Bell', email: 'jerome.bell@gmail.com', phone: '+20 100 734 5521', accountIds: ['wa-1', 'wa-6', 'fb-3', 'fb-4'] },
  { id: 'ep', name: 'Eleanor Pena', email: 'eleanor.pena@gmail.com', phone: '+971 50 118 2290', accountIds: ['wa-7', 'wa-8', 'tg-3'] },
  { id: 'mk', name: 'Mariam Khaled', email: 'mariam.khaled@gmail.com', phone: '+20 122 459 7781', accountIds: ['fb-5', 'fb-6'] },
  { id: 'jj', name: 'Jacob Jones', email: 'jacob.jones@example.com', phone: '+966 13 865 0761', accountIds: [] },
  { id: 'ac', name: 'Arlene McCoy', email: 'arlene.mccoy@gmail.com', phone: '+20 111 903 3365', accountIds: ['wa-9'] },
  { id: 'sh', name: 'Sara Hassan', email: 'sara.hassan@gmail.com', phone: '+20 100 555 0192', accountIds: ['wa-10', 'wa-11', 'tg-4'] },
  { id: 'mh', name: 'Mona Hamdy', email: 'mona.hamdy@gmail.com', phone: '+20 100 555 0144', accountIds: [] },
  { id: 'ar', name: 'Ahmed Ragab', email: 'ahmed.ragab@gmail.com', phone: '+20 120 230 9812', accountIds: ['fb-7'] },
  { id: 'ef', name: 'Esraa Fathy', email: 'esraa.fathy@gmail.com', phone: '+971 4 531 9507', accountIds: [] },
].map((agent) => ({ ...agent, custom: false }))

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
