// Root component: the app frame (sidebar + content) and the page routes.
// <ToastProvider> lets any page show a toast (useToast).
// Home = the dashboard. Add a <Route> here (and a `path` in sidebarMenu.js)
// for each new screen.
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/layout/AppLayout'
import DashboardPage from '@/features/dashboard/DashboardPage'
import InboxPage from '@/features/inbox/InboxPage'
import CampaignsProvider from '@/features/campaigns/CampaignsProvider'
import CampaignsPage from '@/features/campaigns/CampaignsPage'
import CampaignWizardPage from '@/features/campaigns/CampaignWizardPage'
import AgentsPage from '@/features/agents/AgentsPage'
import ToastProvider from '@/shared/components/Toast/ToastProvider'

function App() {
  return (
    <ToastProvider>
      <AppLayout>
        {/* Campaign list + wizard share one store (create → back to the list) */}
        <CampaignsProvider>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/new" element={<CampaignWizardPage />} />
            <Route path="/campaigns/:id/edit" element={<CampaignWizardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CampaignsProvider>
      </AppLayout>
    </ToastProvider>
  )
}

export default App
