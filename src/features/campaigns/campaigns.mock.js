// =============================================================
// TEMPORARY mock data for campaigns (values from Figma).
// Replace with API data later – only CampaignsProvider reads MOCK_CAMPAIGNS,
// the wizard reads ACCOUNTS / AGENTS.
// Dates are offsets from today so every status in the design stays visible.
// Show the empty state (Figma B) with /campaigns?demo=empty
// =============================================================
import { addDays, today } from '@/shared/utils/date'

// Campaign types – label: "campaigns.types.<id>"
export const CAMPAIGN_TYPES = [
  { id: 'whiteFriday', icon: 'shopping-bag' },
  { id: 'blackFriday', icon: 'tag' },
  { id: 'ramadan', icon: 'moon' },
  { id: 'productLaunch', icon: 'rocket' },
  { id: 'seasonal', icon: 'sun' },
  { id: 'custom', icon: 'plus' },
]

// Empty-state shortcuts ("Or start from:")
export const TEMPLATE_TYPES = ['whiteFriday', 'blackFriday', 'ramadan', 'productLaunch']

export const PLATFORM_ORDER = ['whatsapp', 'instagram', 'messenger', 'telegram']

// Connected accounts (id → platform). `address`: phone / handle / page
export const ACCOUNTS = [
  { id: 'wa-cairo', platform: 'whatsapp', name: 'Nile Support — Cairo', address: '+20 100 555 0192' },
  { id: 'wa-orders', platform: 'whatsapp', name: 'Nile Orders', address: '+20 100 555 0144' },
  { id: 'wa-alex', platform: 'whatsapp', name: 'Nile Support — Alex', address: '+20 122 459 7781' },
  { id: 'wa-returns', platform: 'whatsapp', name: 'Nile Returns', address: '+20 111 903 3365' },
  { id: 'wa-uae', platform: 'whatsapp', name: 'Nile VIP Line — UAE', address: '+971 50 118 2290' },
  { id: 'wa-wholesale', platform: 'whatsapp', name: 'Nile Wholesale', address: '+20 120 230 9812' },
  { id: 'wa-ksa', platform: 'whatsapp', name: 'KSA — Alkhobar', address: '+966 13 865 0761' },
  { id: 'wa-dubai', platform: 'whatsapp', name: 'Dubai Branch', address: '+971 4 531 9507' },
  { id: 'wa-marketing', platform: 'whatsapp', name: 'Nile Marketing', address: '+20 100 555 0177' },
  { id: 'ig-home', platform: 'instagram', name: '@nile.home', address: 'Home & kitchen' },
  { id: 'ig-kids', platform: 'instagram', name: '@nile.kids', address: 'Kids & toys' },
  { id: 'ig-fashion', platform: 'instagram', name: '@nile.fashion', address: 'Fashion' },
  { id: 'fb-home', platform: 'messenger', name: 'Nile Home', address: 'facebook.com/nilehome' },
  { id: 'fb-outlet', platform: 'messenger', name: 'Nile Outlet', address: 'facebook.com/nileoutlet' },
  { id: 'fb-electronics', platform: 'messenger', name: 'Nile Electronics', address: 'facebook.com/nileelectronics' },
  { id: 'fb-kids', platform: 'messenger', name: 'Nile Kids', address: 'facebook.com/nilekids' },
  { id: 'tg-deals', platform: 'telegram', name: 'Nile Deals', address: '@niledeals' },
  { id: 'tg-bot', platform: 'telegram', name: 'Nile Support Bot', address: '@nilesupportbot' },
]

// Agents + the accounts they already handle ("Assign Accounts to Agents" setup)
export const AGENTS = [
  { id: 'am', name: 'Arwa Mostafa', email: 'arwa.m@nileretail.com', accountIds: ['wa-cairo', 'wa-orders', 'wa-alex', 'wa-uae', 'ig-home'] },
  { id: 'jb', name: 'Jerome Bell', email: 'jerome.b@nileretail.com', accountIds: ['wa-cairo', 'wa-dubai', 'fb-home', 'fb-outlet'] },
  { id: 'ep', name: 'Eleanor Pena', email: 'eleanor.p@nileretail.com', accountIds: ['wa-orders', 'wa-uae', 'ig-home'] },
  { id: 'mk', name: 'Mariam Khaled', email: 'mariam.k@nileretail.com', accountIds: ['fb-home', 'fb-outlet'] },
  { id: 'jj', name: 'Jacob Jones', email: 'jacob.j@nileretail.com', accountIds: ['tg-deals', 'tg-bot'] },
  { id: 'ac', name: 'Arlene McCoy', email: 'arlene.m@nileretail.com', accountIds: ['wa-wholesale'] },
  { id: 'sh', name: 'Sara Hassan', email: 'sara.h@nileretail.com', accountIds: ['wa-returns', 'wa-ksa', 'ig-fashion'] },
  { id: 'mh', name: 'Mona Hamdy', email: 'mona.h@nileretail.com', accountIds: ['wa-marketing', 'wa-returns', 'fb-electronics'] },
  { id: 'ar', name: 'Ahmed Ragab', email: 'ahmed.r@nileretail.com', accountIds: ['ig-fashion', 'fb-kids'] },
  { id: 'ef', name: 'Esraa Fathy', email: 'esraa.f@nileretail.com', accountIds: ['wa-ksa', 'tg-deals'] },
  { id: 'jl', name: 'Jana Lotfy', email: 'jana.l@nileretail.com', accountIds: ['fb-electronics'] },
  { id: 'ok', name: 'Omar Khaled', email: 'omar.k@nileretail.com', accountIds: ['wa-returns', 'wa-marketing'] },
]

const day = (offset) => addDays(today(), offset)
const allAccounts = ACCOUNTS.map((account) => account.id)

// Campaigns. No `draft` flag → status comes only from dates + completeness.
export const MOCK_CAMPAIGNS = [
  {
    id: 'white-friday-2026',
    name: 'White Friday 2026',
    type: 'whiteFriday',
    description: '30% off kitchen appliances. Prioritise order and delivery questions.',
    startDate: day(-7),
    endDate: day(18),
    accountIds: ['wa-cairo', 'wa-orders', 'wa-alex', 'wa-uae', 'wa-dubai', 'wa-ksa', 'wa-marketing', 'ig-home', 'ig-kids', 'ig-fashion', 'fb-home', 'fb-outlet'],
    agentIds: ['sh', 'mh', 'ar', 'am', 'jb'],
  },
  {
    id: 'flash-sale-1111',
    name: '11.11 Flash Sale',
    type: 'seasonal',
    description: '',
    startDate: day(-1),
    endDate: day(1),
    accountIds: ['wa-returns', 'wa-orders', 'wa-cairo', 'wa-alex'],
    agentIds: ['mh', 'jb'],
  },
  {
    id: 'year-end-clearance',
    name: 'Year-end Clearance',
    type: 'seasonal',
    description: '',
    startDate: day(33),
    endDate: day(49),
    accountIds: ['wa-cairo', 'wa-orders', 'wa-alex', 'wa-uae', 'wa-dubai', 'wa-ksa', 'tg-deals', 'tg-bot'],
    agentIds: ['ar', 'ef', 'jb'],
  },
  {
    id: 'ramadan-2027',
    name: 'Ramadan 2027',
    type: 'ramadan',
    description: '',
    startDate: day(88),
    endDate: day(117),
    accountIds: allAccounts,
    agentIds: ['sh', 'ef', 'mk', 'am', 'jb', 'ep', 'mh', 'ar', 'ok'],
  },
  {
    id: 'air-fryer-x',
    name: 'Air Fryer X Launch',
    type: 'productLaunch',
    description: '',
    startDate: null,
    endDate: null,
    accountIds: ['ig-home', 'ig-kids', 'ig-fashion'],
    agentIds: [],
  },
  {
    id: 'valentines-offers',
    name: 'Valentine’s Offers',
    type: 'seasonal',
    description: '',
    startDate: day(90),
    endDate: day(94),
    accountIds: [],
    agentIds: [],
  },
  {
    id: 'back-to-school',
    name: 'Back to School',
    type: 'seasonal',
    description: '',
    startDate: day(-90),
    endDate: day(-69),
    accountIds: ['wa-cairo', 'wa-orders', 'wa-alex', 'fb-home', 'fb-kids', 'fb-outlet'],
    agentIds: ['ar', 'jb', 'mk', 'jl'],
  },
  {
    id: 'black-friday-2025',
    name: 'Black Friday 2025',
    type: 'blackFriday',
    description: '',
    startDate: day(-362),
    endDate: day(-353),
    accountIds: ['wa-cairo', 'wa-orders', 'wa-alex', 'wa-uae', 'wa-dubai', 'wa-ksa', 'wa-marketing', 'ig-home', 'ig-kids', 'ig-fashion'],
    agentIds: ['sh', 'mh', 'ep', 'am', 'jb', 'ok'],
  },
]
