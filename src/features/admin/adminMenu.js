// =============================================================
// Admin sidebar menu (same shape as layout/Sidebar/sidebarMenu.js)
//   id → "sidebar.nav.<id>",  section title → "sidebar.sections.<title>"
// Overview, Companies, Billing (Plans, Orders, Payment gateways) and
// Channels (WhatsApp, Instagram, Messenger, Telegram), Flow templates and
// Website (Pages, FAQ, Partners, Testimonials, Contact leads) and Settings › General,
// Appearance, Languages, Email (SMTP), Social login, Updates
// have pages; the others only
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
        children: [{ id: 'plans', path: ADMIN_ROUTES.plans }, { id: 'orders', path: ADMIN_ROUTES.orders }, { id: 'paymentGateways', path: ADMIN_ROUTES.gateways }],
      },
      {
        id: 'channels',
        icon: 'channels',
        children: [
          { id: 'whatsapp', path: ADMIN_ROUTES.whatsapp },
          { id: 'instagram', path: ADMIN_ROUTES.instagram },
          { id: 'messenger', path: ADMIN_ROUTES.messenger },
          { id: 'telegram', path: ADMIN_ROUTES.telegram },
        ],
      },
      { id: 'flowTemplates', icon: 'automation', path: ADMIN_ROUTES.flowTemplates },
    ],
  },
  {
    id: 'contentSystem',
    title: 'contentSystem',
    items: [
      {
        id: 'website',
        icon: 'globe',
        children: [
          { id: 'pages', path: ADMIN_ROUTES.pages },
          { id: 'faq', path: ADMIN_ROUTES.faq },
          { id: 'partners', path: ADMIN_ROUTES.partners },
          { id: 'testimonials', path: ADMIN_ROUTES.testimonials },
          { id: 'contactLeads', path: ADMIN_ROUTES.contactLeads },
        ],
      },
      {
        id: 'settings',
        icon: 'settings',
        children: [
          { id: 'general', path: ADMIN_ROUTES.settingsGeneral },
          { id: 'appearance', path: ADMIN_ROUTES.appearance },
          { id: 'languages', path: ADMIN_ROUTES.languages },
          { id: 'smtp', path: ADMIN_ROUTES.smtp },
          { id: 'socialLogin', path: ADMIN_ROUTES.socialLogin },
          { id: 'pushNotifications', path: ADMIN_ROUTES.pushNotifications },
          { id: 'updates', path: ADMIN_ROUTES.updates },
        ],
      },
    ],
  },
]
