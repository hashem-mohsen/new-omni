// =============================================================
// apiClient – the one place that talks to the backend (fetch)
// -------------------------------------------------------------
//   const body = await api.get('/api/omni_settings/me')
//   const body = await api.get('/api/dashboard/overview', { days: 30 })
//   const body = await api.post('/api/omni_agents/invite', { name, email })
// Every call:
//   - is relative to API_BASE_URL (empty = same origin; in dev, Vite
//     proxies /api to API_PROXY_TARGET – see vite.config.js)
//   - sends the Bearer token of the signed-in user (see session/authToken.js);
//     a 401 on a signed-in request signs the user out
//   - resolves with the WHOLE JSON body, not only `data` – some endpoints
//     put fields next to it (login → `token`, get_me → `addon`)
//   - rejects with ApiError when the HTTP status fails OR `success` is
//     false (the backend also reports errors as HTTP 200 + success:false)
// A FormData body (file uploads) is sent as multipart/form-data as it is.
// Pass { signal } to cancel a request (AbortController).
// Pass { onUploadProgress } (0–100) to follow an upload: only then is the
// request sent with XMLHttpRequest (fetch reports no upload progress) –
// same headers, token, errors and signal; every other call uses fetch.
// Pass { token } to send another Bearer token for this one call
// (e.g. the password-recovery token from the email link, the admin token);
// { token: '' } sends none. A 401 then never signs the user out.
// =============================================================
import { API_BASE_URL } from '@/config/app.config'
import { clearAuthToken, getAuthToken } from '@/shared/session/authToken'

export class ApiError extends Error {
  constructor(message, { status = 0, field = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status // HTTP status (0 = network error)
    this.field = field // form field the error belongs to, e.g. "limit"
  }
}

// fetch-like answer from XMLHttpRequest, reporting upload progress
function sendWithProgress(url, { method, headers, body, signal }, onUploadProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const abortError = () => new DOMException('The request was aborted.', 'AbortError')
    if (signal?.aborted) return reject(abortError())
    xhr.open(method, url)
    Object.entries(headers).forEach(([name, value]) => xhr.setRequestHeader(name, value))
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onUploadProgress((event.loaded / event.total) * 100)
    }
    xhr.onload = () =>
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        statusText: xhr.statusText,
        json: async () => JSON.parse(xhr.responseText),
      })
    xhr.onerror = () => reject(new TypeError('Network request failed'))
    xhr.onabort = () => reject(abortError())
    signal?.addEventListener('abort', () => xhr.abort(), { once: true })
    xhr.send(body ?? null)
  })
}

async function request(method, path, { query, body, signal, token: customToken, onUploadProgress } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin)
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
  })

  // { token: '' } = send no token at all (and never touch the user session)
  const sessionToken = customToken === undefined ? getAuthToken() : null
  const token = customToken ?? sessionToken
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  // FormData sets its own multipart Content-Type (with the boundary)
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  let response
  try {
    const init = {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal,
    }
    response = onUploadProgress ? await sendWithProgress(url, init, onUploadProgress) : await fetch(url, init)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(error.message, { status: 0 })
  }

  // Expired / revoked session → back to the sign-in screens
  if (response.status === 401 && sessionToken) clearAuthToken()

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
