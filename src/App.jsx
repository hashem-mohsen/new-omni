// Root component: the page routes.
//   "/"       → public landing page (no sidebar)
//   auth      → /sign-up, /sign-in, /create-account, /forgot-password,
//               /recovery-user/:token – only while signed out (GuestOnly)
//   the rest  → the app frame (sidebar + content) – AppShell,
//               only while signed in (RequireAuth)
// <ToastProvider> lets any page show a toast (useToast).
// Add a <Route> inside AppShell (and a `path` in sidebarMenu.js)
// for each new app screen.
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
