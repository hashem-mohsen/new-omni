// =============================================================
// Session API – who is signed in + their workspace + plan
// -------------------------------------------------------------
// Loaded by <SessionProvider> with the current auth token; signed out → null.
// get_me also returns private fields (password hash, api_key…), so only
// the fields the UI needs are kept.
// =============================================================
import { api } from '@/shared/api/apiClient'

// Plan flag that enables each channel (WhatsApp is in every plan)
const PLAN_CHANNELS = { telegram: 'telegram_inbox', instagram: 'instagram_inbox', messenger: 'messenger_inbox' }

// get_me returns the plan as a JSON *string* (or null without a subscription)
function parsePlan(raw) {
  if (!raw) return null
  try {
    const plan = typeof raw === 'string' ? JSON.parse(raw) : raw
    return {
      id: plan.id,
      title: plan.title,
      // Channels this plan includes, e.g. ['whatsapp', 'telegram', 'instagram']
      channels: ['whatsapp', ...Object.keys(PLAN_CHANNELS).filter((id) => Number(plan[PLAN_CHANNELS[id]]) === 1)],
    }
  } catch {
    return null
  }
}

export async function getSession({ token } = {}, { signal } = {}) {
  if (!token) return null

  // omni_settings failing must not hide the user (sidebar footer / log out):
  // the workspace and role are then left empty
  const [me, settings] = await Promise.all([
    api.get('/api/user/get_me', null, { signal }),
    api.get('/api/omni_settings/me', null, { signal }).catch((error) => {
      if (signal?.aborted) throw error
      return null
    }),
  ])

  const { uid, name, email, plan } = me.data
  const { workspace, is_agent: isAgent } = settings?.data ?? {}

  return {
    // role → "roles.<role>" translation key
    user: { uid, name, email, role: settings ? (isAgent ? 'agent' : 'owner') : null },
    workspace: { name: workspace?.name ?? '' },
    plan: parsePlan(plan),
  }
}
