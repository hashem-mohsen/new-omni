// =============================================================
// Landing page – public API calls (no sign-in)
//   getPublicPlans() → { currency: { code, symbol }, plans: [{ id, title,
//     description, price, price_strike, days, trial, features }] }
// { token: '' } sends no token, so a 401 never signs anyone out (LP-09).
// =============================================================
import { api } from '@/shared/api/apiClient'

export async function getPublicPlans(_params, { signal } = {}) {
  const body = await api.get('/api/omni_auth/plans', null, { token: '', signal })
  return Array.isArray(body.data?.plans) ? body.data.plans : []
}
