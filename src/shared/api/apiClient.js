// =============================================================
// apiClient – the one place that talks to the backend (fetch)
// -------------------------------------------------------------
//   const body = await api.get('/api/omni_settings/me')
//   const body = await api.get('/api/dashboard/overview', { days: 30 })
//   const body = await api.post('/api/omni_agents/invite', { name, email })
// Every call:
//   - is relative to API_BASE_URL (empty = same origin; in dev, Vite
//     proxies /api to API_PROXY_TARGET – see vite.config.js)
//   - sends the Bearer token (API_TOKEN)
//   - resolves with the WHOLE JSON body, not only `data` – some endpoints
//     put fields next to it (login → `token`, get_me → `addon`)
//   - rejects with ApiError when the HTTP status fails OR `success` is
//     false (the backend also reports errors as HTTP 200 + success:false)
// Pass { signal } to cancel a request (AbortController).
// =============================================================
import { API_BASE_URL, API_TOKEN } from '@/config/app.config'

export class ApiError extends Error {
  constructor(message, { status = 0, field = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status // HTTP status (0 = network error)
    this.field = field // form field the error belongs to, e.g. "limit"
  }
}

async function request(method, path, { query, body, signal } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin)
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
  })

  const headers = { Accept: 'application/json' }
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(error.message, { status: 0 })
  }

  const json = await response.json().catch(() => null)
  if (!response.ok || !json || json.success === false) {
    throw new ApiError(json?.msg ?? response.statusText, { status: response.status, field: json?.field ?? null })
  }
  return json
}

export const api = {
  get: (path, query, options) => request('GET', path, { ...options, query }),
  post: (path, body, options) => request('POST', path, { ...options, body }),
}
