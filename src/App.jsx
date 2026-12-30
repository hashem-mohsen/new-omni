// Root component: the page routes.
//   "/"       → public landing page (no sidebar)
//   auth      → /sign-up, /sign-in, /create-account, /forgot-password,
//               /recovery-user/:token – only while signed out (GuestOnly)
//   the rest  → the app frame (sidebar + content) – AppShell,
//               only while signed in (RequireAuth)
//   /admin/*  → admin panel, its own session (AdminSessionProvider):
//               /admin/login, /admin/forgot-password while signed out,
//               /admin/overview, /admin/companies, /admin/billing/plans
//               (+ /new, /:id/edit), /admin/billing/orders, /admin/billing/gateways,
//               /admin/channels/whatsapp/:tab, /admin/channels/instagram | messenger | telegram,
//               /admin/flow-templates, /admin/website/pages (+ /new, /legal/:slug, /:id/edit),
//               /admin/website/faq, /admin/website/partners, /admin/website/testimonials,
//               /admin/website/contact-leads, /admin/settings/general,
//               /admin/settings/appearance (+ /new, /:id/edit),
//               /admin/settings/languages (+ /:code/edit), /admin/settings/smtp,
//               /admin/settings/social-login, /admin/settings/push-notifications,
//               /admin/settings/updates
//               (AdminShell) while signed in;
//               /admin → overview
// <ToastProvider> lets any page show a toast (useToast).
// Add a <Route> inside AppShell (and a `path` in sidebarMenu.js)
// for each new app screen.
import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { loadBrandTheme, useBrandThemeScope } from '@/shared/theme/brandTheme'
import { getAuthToken, subscribeAuthToken } from '@/shared/session/authToken'
import { adminToken } from '@/features/admin/adminSession'
import AppLayout from '@/layout/AppLayout'
import LandingPage from '@/features/landing/LandingPage'
import { GuestOnly, RequireAuth } from '@/features/auth/AuthGuards'
import { AUTH_ROUTES } from '@/features/auth/auth.routes'
import EntryPage from '@/features/auth/pages/EntryPage'
import SignInPage from '@/features/auth/pages/SignInPage'
import CreateAccountPage from '@/features/auth/pages/CreateAccountPage'
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage'
import DashboardPage from '@/features/dashboard/DashboardPage'
import InboxPage from '@/features/inbox/InboxPage'
import CampaignsProvider from '@/features/campaigns/CampaignsProvider'
import CampaignsPage from '@/features/campaigns/CampaignsPage'
import CampaignWizardPage from '@/features/campaigns/CampaignWizardPage'
import AgentsPage from '@/features/agents/AgentsPage'
import ContactsPage from '@/features/contacts/ContactsPage'
import TasksPage from '@/features/tasks/TasksPage'
import TasksProvider from '@/features/tasks/TasksProvider'
import CallsProvider from '@/features/calls/CallsProvider'
import LeadSourcesPage from '@/features/leads/LeadSourcesPage'
import CallLogsPage from '@/features/calls/CallLogsPage'
import CallFlowsPage from '@/features/calls/CallFlowsPage'
import CallFlowEditorPage from '@/features/calls/CallFlowEditorPage'
import CallSettingsPage from '@/features/calls/CallSettingsPage'
import TemplatesProvider from '@/features/templates/TemplatesProvider'
import TemplatesPage from '@/features/templates/TemplatesPage'
import TemplateEditorPage from '@/features/templates/TemplateEditorPage'
import FormsProvider from '@/features/forms/FormsProvider'
import FormsPage from '@/features/forms/FormsPage'
import FormBuilderPage from '@/features/forms/FormBuilderPage'
import FormSubmissionsPage from '@/features/forms/FormSubmissionsPage'
import AutomationProvider from '@/features/automation/AutomationProvider'
import FlowsPage from '@/features/automation/FlowsPage'
import FlowEditorPage from '@/features/automation/FlowEditorPage'
import ChatbotsPage from '@/features/automation/ChatbotsPage'
import ChatbotBuilderPage from '@/features/automation/ChatbotBuilderPage'
import CommentRulesPage from '@/features/automation/CommentRulesPage'
import TemplateLibraryPage from '@/features/automation/TemplateLibraryPage'
import ReportsPage from '@/features/reports/ReportsPage'
import IntegrationsPage from '@/features/integrations/IntegrationsPage'
import ChannelsPage from '@/features/channels/ChannelsPage'
import WidgetPage from '@/features/channels/WidgetPage'
import SettingsPage from '@/features/settings/SettingsPage'
import RoleEditorPage from '@/features/settings/RoleEditorPage'
import ToastProvider from '@/shared/components/Toast/ToastProvider'
import AdminSessionProvider from '@/features/admin/AdminSessionProvider'
import { AdminGuestOnly, RequireAdmin } from '@/features/admin/AdminGuards'
import AdminShell from '@/features/admin/AdminShell'
import AdminLoginPage from '@/features/admin/pages/AdminLoginPage'
import AdminForgotPasswordPage from '@/features/admin/pages/AdminForgotPasswordPage'
import AdminOverviewPage from '@/features/admin/pages/AdminOverviewPage'
import AdminCompaniesPage from '@/features/admin/pages/AdminCompaniesPage'
import AdminPlansPage from '@/features/admin/pages/AdminPlansPage'
import AdminPlanEditorPage from '@/features/admin/pages/AdminPlanEditorPage'
import AdminOrdersPage from '@/features/admin/pages/AdminOrdersPage'
import AdminGatewaysPage from '@/features/admin/pages/AdminGatewaysPage'
import AdminWhatsAppPage from '@/features/admin/pages/AdminWhatsAppPage'
import AdminInstagramPage from '@/features/admin/pages/AdminInstagramPage'
import AdminMessengerPage from '@/features/admin/pages/AdminMessengerPage'
import AdminTelegramPage from '@/features/admin/pages/AdminTelegramPage'
import AdminFlowTemplatesPage from '@/features/admin/pages/AdminFlowTemplatesPage'
import AdminPagesPage from '@/features/admin/pages/AdminPagesPage'
import AdminPageEditorPage from '@/features/admin/pages/AdminPageEditorPage'
import AdminFaqPage from '@/features/admin/pages/AdminFaqPage'
import AdminPartnersPage from '@/features/admin/pages/AdminPartnersPage'
import AdminTestimonialsPage from '@/features/admin/pages/AdminTestimonialsPage'
import AdminContactLeadsPage from '@/features/admin/pages/AdminContactLeadsPage'
import AdminGeneralSettingsPage from '@/features/admin/pages/AdminGeneralSettingsPage'
import AdminAppearancePage from '@/features/admin/pages/AdminAppearancePage'
import AdminThemeEditorPage from '@/features/admin/pages/AdminThemeEditorPage'
import AdminLanguagesPage from '@/features/admin/pages/AdminLanguagesPage'
import AdminTranslationsPage from '@/features/admin/pages/AdminTranslationsPage'
import AdminSmtpPage from '@/features/admin/pages/AdminSmtpPage'
import AdminSocialLoginPage from '@/features/admin/pages/AdminSocialLoginPage'
import AdminPushNotificationsPage from '@/features/admin/pages/AdminPushNotificationsPage'
import AdminUpdatesPage from '@/features/admin/pages/AdminUpdatesPage'
import { ADMIN_ROUTES } from '@/features/admin/admin.routes'

// Sidebar + content frame shared by every app screen
function AppShell() {
  return (
    <AppLayout>
      {/* Campaign list + wizard share one store (create → back to the list) */}
      <CampaignsProvider>
        {/* Tasks page + Contacts share one task list */}
        <TasksProvider>
          {/* Call logs, flows (+ editor) and settings share one store */}
          <CallsProvider>
            {/* Message templates list + editor, WhatsApp forms list + builder +
                submissions (a sync keeps running after its dialog closes) */}
            <TemplatesProvider>
              <FormsProvider>
                {/* Automation: flows, chatbots, comment rules (+ editors) */}
                <AutomationProvider>
                  <Outlet />
                </AutomationProvider>
              </FormsProvider>
            </TemplatesProvider>
          </CallsProvider>
        </TasksProvider>
      </CampaignsProvider>
    </AppLayout>
  )
}

function App() {
  // Each account's active theme: the user's / agent's on the app, the
  // admin's on /admin – loaded again on sign in / out (shared/theme/brandTheme.js)
  useBrandThemeScope()
  useEffect(() => {
    loadBrandTheme('app', getAuthToken())
    loadBrandTheme('admin', adminToken.get())
    const offUser = subscribeAuthToken((token) => loadBrandTheme('app', token))
    const offAdmin = adminToken.subscribe((token) => loadBrandTheme('admin', token))
    return () => {
      offUser()
      offAdmin()
    }
  }, [])

  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<GuestOnly />}>
          <Route path={AUTH_ROUTES.entry} element={<EntryPage />} />
          <Route path={AUTH_ROUTES.signIn} element={<SignInPage />} />
          <Route path={AUTH_ROUTES.createAccount} element={<CreateAccountPage />} />
          <Route path={AUTH_ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
          <Route path={`${AUTH_ROUTES.resetPassword}/:token?`} element={<ResetPasswordPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/calls" element={<Navigate to="/calls/logs" replace />} />
            <Route path="/calls/logs" element={<CallLogsPage />} />
            <Route path="/calls/flows" element={<CallFlowsPage />} />
            <Route path="/calls/flows/:id" element={<CallFlowEditorPage />} />
            <Route path="/calls/settings" element={<CallSettingsPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/new" element={<CampaignWizardPage />} />
            <Route path="/campaigns/:id/edit" element={<CampaignWizardPage />} />
            <Route path="/campaigns/ads" element={<LeadSourcesPage />} />
            <Route path="/campaigns/templates" element={<TemplatesPage />} />
            <Route path="/campaigns/templates/new" element={<TemplateEditorPage />} />
            <Route path="/campaigns/templates/:id/edit" element={<TemplateEditorPage />} />
            <Route path="/campaigns/forms" element={<FormsPage />} />
            <Route path="/campaigns/forms/new" element={<FormBuilderPage />} />
            <Route path="/campaigns/forms/:id/edit" element={<FormBuilderPage />} />
            <Route path="/campaigns/forms/:id" element={<FormSubmissionsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/channels" element={<ChannelsPage />} />
            <Route path="/channels/widget" element={<WidgetPage />} />
            <Route path="/integrations" element={<IntegrationsPage />} />
            <Route path="/settings" element={<Navigate to="/settings/general" replace />} />
            <Route path="/settings/roles/:id" element={<RoleEditorPage />} />
            <Route path="/settings/:section" element={<SettingsPage />} />
            <Route path="/automation" element={<Navigate to="/automation/flows" replace />} />
            <Route path="/automation/flows" element={<FlowsPage />} />
            <Route path="/automation/flows/:id" element={<FlowEditorPage />} />
            <Route path="/automation/chatbots" element={<ChatbotsPage />} />
            <Route path="/automation/chatbots/:id" element={<ChatbotBuilderPage />} />
            <Route path="/automation/comment-to-dm" element={<CommentRulesPage />} />
            <Route path="/automation/templates" element={<TemplateLibraryPage />} />
          </Route>
        </Route>
        <Route path={ADMIN_ROUTES.root} element={<AdminSessionProvider />}>
          <Route index element={<Navigate to={ADMIN_ROUTES.overview} replace />} />
          <Route element={<AdminGuestOnly />}>
            <Route path={ADMIN_ROUTES.login} element={<AdminLoginPage />} />
            <Route path={ADMIN_ROUTES.forgotPassword} element={<AdminForgotPasswordPage />} />
          </Route>
          <Route element={<RequireAdmin />}>
            <Route element={<AdminShell />}>
              <Route path={ADMIN_ROUTES.overview} element={<AdminOverviewPage />} />
              <Route path={ADMIN_ROUTES.companies} element={<AdminCompaniesPage />} />
              <Route path={ADMIN_ROUTES.plans} element={<AdminPlansPage />} />
              <Route path={ADMIN_ROUTES.newPlan} element={<AdminPlanEditorPage />} />
              <Route path={ADMIN_ROUTES.editPlan} element={<AdminPlanEditorPage />} />
              <Route path={ADMIN_ROUTES.orders} element={<AdminOrdersPage />} />
              <Route path={ADMIN_ROUTES.gateways} element={<AdminGatewaysPage />} />
              <Route path={ADMIN_ROUTES.whatsapp} element={<AdminWhatsAppPage />} />
              <Route path={ADMIN_ROUTES.whatsappTab} element={<AdminWhatsAppPage />} />
              <Route path={ADMIN_ROUTES.instagram} element={<AdminInstagramPage />} />
              <Route path={ADMIN_ROUTES.messenger} element={<AdminMessengerPage />} />
              <Route path={ADMIN_ROUTES.telegram} element={<AdminTelegramPage />} />
              <Route path={ADMIN_ROUTES.flowTemplates} element={<AdminFlowTemplatesPage />} />
              <Route path={ADMIN_ROUTES.pages} element={<AdminPagesPage />} />
              <Route path={ADMIN_ROUTES.newPage} element={<AdminPageEditorPage />} />
              <Route path={ADMIN_ROUTES.legalPage} element={<AdminPageEditorPage />} />
              <Route path={ADMIN_ROUTES.editPage} element={<AdminPageEditorPage />} />
              <Route path={ADMIN_ROUTES.faq} element={<AdminFaqPage />} />
              <Route path={ADMIN_ROUTES.partners} element={<AdminPartnersPage />} />
              <Route path={ADMIN_ROUTES.testimonials} element={<AdminTestimonialsPage />} />
              <Route path={ADMIN_ROUTES.contactLeads} element={<AdminContactLeadsPage />} />
              <Route path={ADMIN_ROUTES.settingsGeneral} element={<AdminGeneralSettingsPage />} />
              <Route path={ADMIN_ROUTES.appearance} element={<AdminAppearancePage />} />
              <Route path={ADMIN_ROUTES.newTheme} element={<AdminThemeEditorPage />} />
              <Route path={ADMIN_ROUTES.editTheme} element={<AdminThemeEditorPage />} />
              <Route path={ADMIN_ROUTES.languages} element={<AdminLanguagesPage />} />
              <Route path={ADMIN_ROUTES.editTranslations} element={<AdminTranslationsPage />} />
              <Route path={ADMIN_ROUTES.smtp} element={<AdminSmtpPage />} />
              <Route path={ADMIN_ROUTES.socialLogin} element={<AdminSocialLoginPage />} />
              <Route path={ADMIN_ROUTES.pushNotifications} element={<AdminPushNotificationsPage />} />
              <Route path={ADMIN_ROUTES.updates} element={<AdminUpdatesPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={ADMIN_ROUTES.root} replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
