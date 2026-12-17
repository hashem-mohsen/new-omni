// =============================================================
// Admin sidebar menu (same shape as layout/Sidebar/sidebarMenu.js)
//   id → "sidebar.nav.<id>",  section title → "sidebar.sections.<title>"
// Overview and Companies have pages; the others only highlight and have no
// sub-items until their screens are designed (GAP-010).
// =============================================================
import { ADMIN_ROUTES } from './admin.routes'

export const ADMIN_MENU = [
  {
    id: 'admin',
    items: [
      { id: 'overview', icon: 'home', path: ADMIN_ROUTES.overview },
      { id: 'companies', icon: 'companies', path: ADMIN_ROUTES.companies },
    ],
  },
  {
    id: 'billingChannels',
    title: 'billingChannels',
    items: [
      { id: 'billing', icon: 'credit-card' },
      { id: 'channels', icon: 'channels' },
      { id: 'flowTemplates', icon: 'automation' },
    ],
  },
  {
    id: 'contentSystem',
    title: 'contentSystem',
    items: [
      { id: 'website', icon: 'globe' },
      { id: 'settings', icon: 'settings' },
    ],
  },
]
