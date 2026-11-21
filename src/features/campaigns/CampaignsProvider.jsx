// =============================================================
// <CampaignsProvider /> – holds the campaign list (see campaignsStore.js)
// =============================================================
import { useCallback, useMemo, useState } from 'react'
import { CampaignsContext } from './campaignsStore'
import { MOCK_CAMPAIGNS } from './campaigns.mock'

function CampaignsProvider({ children }) {
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS)

  // Insert or update (by id). New campaigns go to the top. Returns the saved id.
  const saveCampaign = useCallback((campaign) => {
    const id = campaign.id ?? crypto.randomUUID()
    setCampaigns((list) =>
      list.some((item) => item.id === id)
        ? list.map((item) => (item.id === id ? { ...campaign, id } : item))
        : [{ ...campaign, id }, ...list],
    )
    return id
  }, [])

  const removeCampaign = useCallback((id) => setCampaigns((list) => list.filter((item) => item.id !== id)), [])

  const value = useMemo(() => ({ campaigns, saveCampaign, removeCampaign }), [campaigns, saveCampaign, removeCampaign])

  return <CampaignsContext.Provider value={value}>{children}</CampaignsContext.Provider>
}

export default CampaignsProvider
