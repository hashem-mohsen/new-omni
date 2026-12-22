// Admin panel paths – used by App.jsx, the guards, the menu and the screens
//   /admin → overview when signed in as admin, otherwise the admin login
export const ADMIN_ROUTES = {
  root: '/admin',
  login: '/admin/login',
  forgotPassword: '/admin/forgot-password',
  overview: '/admin/overview',
  companies: '/admin/companies',
  plans: '/admin/billing/plans',
  orders: '/admin/billing/orders',
  gateways: '/admin/billing/gateways',
  whatsapp: '/admin/channels/whatsapp',
  whatsappTab: '/admin/channels/whatsapp/:tab',
  instagram: '/admin/channels/instagram',
  messenger: '/admin/channels/messenger',
  telegram: '/admin/channels/telegram',
  flowTemplates: '/admin/flow-templates',
  newPlan: '/admin/billing/plans/new',
  editPlan: '/admin/billing/plans/:id/edit',
}

// /admin/billing/plans/19/edit
export const editPlanPath = (id) => ADMIN_ROUTES.editPlan.replace(':id', id)

// /admin/channels/whatsapp/logs
export const whatsappTabPath = (tab) => ADMIN_ROUTES.whatsappTab.replace(':tab', tab)
