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
import ToastProvider from '@/shared/components/Toast/ToastProvider'

// Sidebar + content frame shared by every app screen
function AppShell() {
  return (
    <AppLayout>
      {/* Campaign list + wizard share one store (create → back to the list) */}
      <CampaignsProvider>
        <Outlet />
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
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/new" element={<CampaignWizardPage />} />
            <Route path="/campaigns/:id/edit" element={<CampaignWizardPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
