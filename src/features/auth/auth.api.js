// =============================================================
// Auth API – sign in, sign up, password recovery
// -------------------------------------------------------------
// Each function returns a promise and rejects with ApiError
// (shared/api/apiClient.js); `error.message` is the backend `msg`.
// Owner accounts only for now (agent login: /api/agent/login – GAP-008b).
// Note: modify_password takes the new password in the query string (backend contract).
// =============================================================
import { api, ApiError } from '@/shared/api/apiClient'

// The backend answers a failed login with HTTP 200 + { msg } (no `success:false`),
// so a response without a token is treated as an error here.
function tokenFrom(body) {
  if (!body?.token) throw new ApiError(body?.msg ?? 'Invalid credentials', { status: 401 })
  return body.token
}

// → token
export async function login({ email, password }) {
  return tokenFrom(await api.post('/api/user/login', { email, password }))
}

// → token. If signup doesn't return one, sign in with the same details.
export async function signup({ name, email, password, mobile }) {
  const body = await api.post('/api/user/signup', {
    name,
    email,
    password,
    mobile_with_country_code: mobile,
    acceptPolicy: true,
  })
  return body?.token ?? login({ email, password })
}

// Emails a reset link. The backend answers success even for unknown
// emails (it doesn't reveal which emails have an account).
// A rejected email comes back as HTTP 200 + { msg } without `success`,
// so only `success: true` counts as sent.
// ("send_resovery" is the real backend path.)
export async function sendRecovery({ email }) {
  const body = await api.post('/api/user/send_resovery', { email })
  if (body?.success !== true) throw new ApiError(body?.msg ?? 'Please enter a valid email', { status: 422 })
}

// Sets the new password with the recovery token from the email link
// (sent as the Bearer token of this one call). Every failure is HTTP 200 +
// success:false, and the password is checked before the link:
//   "Use at least 6 characters" / "Please provide a password" → stays on the form
//   "This link is invalid or has expired…"                     → status 410 (R5)
// The backend has no error code, so the link error is told apart by its text.
const LINK_ERROR = /invalid|expired/i

export async function resetPassword({ token, password }) {
  try {
    await api.get('/api/user/modify_password', { pass: password }, { token })
  } catch (error) {
    const linkRejected = error.status === 401 || error.status === 403 || LINK_ERROR.test(error.message)
    if (error.status > 0 && error.status < 500 && linkRejected) throw new ApiError(error.message, { status: 410 })
    throw error
  }
}
