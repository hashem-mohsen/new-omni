// =============================================================
// Admin sidebar menu (same shape as layout/Sidebar/sidebarMenu.js)
//   id → "sidebar.nav.<id>",  section title → "sidebar.sections.<title>"
// Overview, Companies and Billing › Plans / Orders have pages; the others only
// highlight until their screens are designed (GAP-010, GAP-P14).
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
      {
        id: 'billing',
        icon: 'credit-card',
        children: [{ id: 'plans', path: ADMIN_ROUTES.plans }, { id: 'orders', path: ADMIN_ROUTES.orders }, { id: 'paymentGateways' }],
      },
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
