// =============================================================
// Campaigns store – shared by the list and the create/edit wizard
// -------------------------------------------------------------
//   const { campaigns, saveCampaign, removeCampaign } = useCampaigns()
// <CampaignsProvider> (CampaignsProvider.jsx) wraps the app routes, so a
// campaign created in the wizard is in the list when you come back.
// In-memory for now – swap the provider's state for API calls later.
// =============================================================
import { createContext, useContext } from 'react'

export const CampaignsContext = createContext(null)

export function useCampaigns() {
  const value = useContext(CampaignsContext)
  if (!value) throw new Error('useCampaigns must be used inside <CampaignsProvider>')
  return value
}
