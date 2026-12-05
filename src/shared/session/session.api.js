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

// The session request in flight, shared by callers with the same token –
// React StrictMode (dev) mounts SessionProvider twice, which would otherwise
// send get_me + omni_settings/me twice. Callers stop waiting via their own
// `signal` (useApiData ignores aborted results); the request itself is not
// cancelled, so a second caller can still use it.
let inflight = null

function loadSession(token) {
  if (inflight?.token === token) return inflight.promise
  const promise = fetchSession().finally(() => {
    if (inflight?.promise === promise) inflight = null
  })
  inflight = { token, promise }
  return promise
}

async function fetchSession() {
  // omni_settings failing must not hide the user (sidebar footer / log out):
  // the workspace is then left empty
  const [me, settings] = await Promise.all([
    api.get('/api/user/get_me'),
    api.get('/api/omni_settings/me').catch(() => null),
  ])

  const { uid, name, email, role, plan } = me.data
  const { workspace } = settings?.data ?? {}

  return {
    // role as get_me returns it (e.g. "user") → "roles.<role>" translation key
    user: { uid, name, email, role: role ?? null },
    workspace: { name: workspace?.name ?? '' },
    plan: parsePlan(plan),
  }
}

export function getSession({ token } = {}, { signal } = {}) {
  if (!token) return Promise.resolve(null)
  if (signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'))

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal?.addEventListener('abort', onAbort, { once: true })
    loadSession(token)
      .then(resolve, reject)
      .finally(() => signal?.removeEventListener('abort', onAbort))
  })
}
