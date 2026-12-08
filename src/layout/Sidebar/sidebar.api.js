// =============================================================
// Sidebar badge counts (by menu item id)
// -------------------------------------------------------------
//   getSidebarCounts() → { inbox, channels }
//     inbox     conversations with unread messages (/omni_inbox/chats counts.unread)
//     channels  connected accounts (/agent_accounts/overview)
// A count that fails to load is left out (its badge just isn't shown).
// =============================================================
import { api } from '@/shared/api/apiClient'

export async function getSidebarCounts(_params, { signal } = {}) {
  const quiet = (request) =>
    request.catch((error) => {
      if (signal?.aborted) throw error
      return null
    })

  // limit 1 – only the counts are needed, not the rows
  const [chats, overview] = await Promise.all([
    quiet(api.get('/api/omni_inbox/chats', { view: 'unread', limit: 1, offset: 0 }, { signal })),
    quiet(api.get('/api/agent_accounts/overview', null, { signal })),
  ])

  return {
    inbox: chats?.data?.counts?.unread,
    channels: overview?.data?.accounts?.length,
  }
}
