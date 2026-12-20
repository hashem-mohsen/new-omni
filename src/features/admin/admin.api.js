// =============================================================
// Admin API – /api/admin/*
// -------------------------------------------------------------
//   login({ email, password })   → token
//   sendRecovery({ email })      emails a reset link
//   getAdmin({ token })          → { uid, email, role } | null (signed out)
//   getOverview()                → the Overview page data (see below)
//   getCompanies() · updateCompanyPlan · updateCompany · deleteCompany ·
//   loginAsCompany               → the Companies page
//   getPlans() · createPlan · updatePlan · deletePlan
//                                → Billing › Plans
//   getOrders() · deleteOrder    → Billing › Orders (bottom of the file)
// Every call sends the ADMIN token ('' = none – never the user's token,
// see apiClient); a 401 (or `logout: true`) on a signed-in call signs the
// admin out.
// Rejects with ApiError (`error.message` = backend `msg`).
// =============================================================
import { api, ApiError } from '@/shared/api/apiClient'
import { adminToken } from './adminSession'

// A missing / expired token comes back as HTTP 200 + { msg, logout: true }
// (no `success:false`), so it is turned into a 401 here.
async function adminCall(send) {
  const token = adminToken.get()
  try {
    const body = await send({ token })
    if (body?.logout === true) throw new ApiError(body.msg ?? 'Session expired', { status: 401 })
    return body
  } catch (error) {
    if (error.status === 401 && token) adminToken.clear()
    throw error
  }
}

// A failed login may come back as HTTP 200 + { msg } without a token
export async function login({ email, password }) {
  const body = await adminCall((options) => api.post('/api/admin/login', { email, password }, { ...options, token: '' }))
  if (!body?.token) throw new ApiError(body?.msg ?? 'Invalid credentials', { status: 401 })
  return body.token
}

// Only `success: true` counts as sent (as /api/user/send_resovery –
// "resovery" is the real backend path)
export async function sendRecovery({ email }) {
  const body = await adminCall((options) => api.post('/api/admin/send_resovery', { email }, { ...options, token: '' }))
  if (body?.success !== true) throw new ApiError(body?.msg ?? 'Please enter a valid email', { status: 422 })
}

// get_admin also returns the password hash – only what the UI needs is kept
export async function getAdmin({ token } = {}, { signal } = {}) {
  if (!token) return null
  const { data } = await adminCall((options) => api.get('/api/admin/get_admin', null, { ...options, signal }))
  return { uid: data.uid, email: data.email, role: data.role ?? null }
}

// messageTypes comes as 7 numbers in this order (GAP-007)
const MESSAGE_TYPES = ['text', 'image', 'document', 'audio', 'video', 'template', 'other']

const months = (values) => Array.from({ length: 12 }, (_, month) => Number(values?.[month]) || 0)

// Overview page (Figma "Overview")
//   kpis          activeChats · aiAgents · completedTasks (null – no API, GAP-006) · whatsappAccounts
//   signups       12 months (Jan → Dec): { paid, trial }
//   messageTypes  [{ id, count, share }] – share in % of all messages
//   messageVolume 12 months (Jan → Dec): { messages }
//   companies     latest sign-ups: { id, name, email, plan | null }
export async function getOverview(_params, { signal } = {}) {
  const dashboard = await adminCall((options) => api.get('/api/admin/get_dashboard_for_user', null, { ...options, signal }))

  const data = dashboard.data ?? {}
  const paid = months(data.paid)
  const trial = months(data.unpaid)
  const volume = months(data.messagesByMonth)
  const typeCounts = MESSAGE_TYPES.map((id, index) => ({ id, count: Number(data.messageTypes?.[index]) || 0 }))
  const totalMessages = typeCounts.reduce((sum, type) => sum + type.count, 0)

  return {
    kpis: {
      activeChats: data.chatLength ?? 0,
      aiAgents: data.agentLength ?? 0,
      completedTasks: null,
      whatsappAccounts: data.activeInstances ?? 0,
    },
    signups: paid.map((value, month) => ({ month, paid: value, trial: trial[month] })),
    messageTypes: typeCounts.map((type) => ({ ...type, share: totalMessages ? (type.count / totalMessages) * 100 : 0 })),
    messageVolume: volume.map((messages, month) => ({ month, messages })),
    companies: (data.recentUsers ?? []).map((user) => ({
      id: user.id,
      name: user.name ?? '',
      email: user.email ?? '',
      // "No Plan" → null (grey pill)
      plan: user.plan && !/^no plan$/i.test(user.plan) ? user.plan : null,
    })),
  }
}

// ---------- Companies (workspace owners – /api/admin/get_users) ----------

// The plan comes as a JSON *string* (or null without a subscription)
function parsePlan(raw) {
  if (!raw) return null
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

// One company row. `raw` is the user exactly as get_users returned it:
// update_user expects the whole object back (backend contract), so it is
// kept for the save – never shown.
function toCompany(user) {
  const plan = parsePlan(user.plan)
  return {
    id: user.id,
    uid: user.uid,
    name: (user.name ?? '').trim(),
    email: user.email ?? '',
    mobile: user.mobile_with_country_code ?? '',
    timezone: user.timezone ?? '',
    plan: plan ? { id: plan.id, title: plan.title ?? '' } : null,
    planExpire: user.plan_expire ? Number(user.plan_expire) : null,
    raw: user,
  }
}

// → { companies, plans } – plans are the full objects update_plan expects
export async function getCompanies(_params, { signal } = {}) {
  const [users, plans] = await Promise.all([
    adminCall((options) => api.get('/api/admin/get_users', null, { ...options, signal })),
    adminCall((options) => api.get('/api/admin/get_plans', null, { ...options, signal })),
  ])
  return {
    companies: (users.data ?? []).map(toCompany),
    plans: plans.data ?? [],
  }
}

// Changing the plan is saved at once (update_plan sets the new expiry)
export async function updateCompanyPlan({ uid, plan }) {
  await adminCall((options) => api.post('/api/admin/update_plan', { plan, uid }, options))
}

// The other fields: the whole user object with the edited values
export async function updateCompany(user) {
  await adminCall((options) => api.post('/api/admin/update_user', user, options))
}

export async function deleteCompany({ id }) {
  await adminCall((options) => api.post('/api/admin/del_user', { id }, options))
}

// → a workspace token for that company (opens its dashboard)
export async function loginAsCompany({ uid }) {
  const body = await adminCall((options) => api.post('/api/admin/auto_login', { uid }, options))
  if (!body?.token) throw new ApiError(body?.msg ?? 'Could not log in as this company', { status: 422 })
  return body.token
}

// ---------- Plans (Billing › Plans) ----------
// Plans come back as the backend stores them (flags as 1/0, some numbers as
// strings) – plans.utils.js turns them into the form / card shape and back.

// A failed write may come back as HTTP 200 + { success: false, msg }
function ensureSuccess(body, fallback) {
  if (body?.success === false) throw new ApiError(body.msg ?? fallback, { status: 422 })
  return body
}

export async function getPlans(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_plans', null, { ...options, signal }))
  return body.data ?? []
}

export async function createPlan(payload) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/add_plan', payload, options)), 'Could not create the plan')
}

// payload = the whole plan + its `id`
export async function updatePlan(payload) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_plan_data', payload, options)), 'Could not save the plan')
}

export async function deletePlan({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_plan', { id }, options)), 'Could not delete the plan')
}

// ---------- Orders (Billing › Orders) ----------
// get_orders has no company details (name / email come back null) and no
// status: the company is looked up in get_users by `uid` (GAP-O01) and every
// order counts as paid until the backend sends a status (GAP-O02).
// `data` holds the bought plan as a JSON string for offline orders; for
// gateway payments it is only the payment token – then the plan is unknown
// (GAP-O03).

function orderPlan(raw) {
  if (!raw || typeof raw !== 'string' || !raw.trim().startsWith('{')) return null
  try {
    const plan = JSON.parse(raw)?.plan
    return plan ? { id: plan.id, title: plan.title ?? '', days: Number(plan.plan_duration_in_days) || null } : null
  } catch {
    return null
  }
}

function toOrder(order, companies) {
  const user = companies.get(order.uid)
  const name = (user?.name ?? order.name ?? '').trim()
  return {
    id: order.id,
    code: `ORD-${order.id}`,
    uid: order.uid,
    company: name ? { name, email: user?.email ?? order.email ?? '' } : null,
    plan: orderPlan(order.data),
    amount: Number(order.amount) || 0,
    method: (order.payment_mode ?? '').toLowerCase(),
    status: 'paid',
    createdAt: order.orderCreatedAt ?? null,
  }
}

// → orders, newest first (GAP-O09)
export async function getOrders(_params, { signal } = {}) {
  const [orders, users] = await Promise.all([
    adminCall((options) => api.get('/api/admin/get_orders', null, { ...options, signal })),
    adminCall((options) => api.get('/api/admin/get_users', null, { ...options, signal })),
  ])
  const companies = new Map((users.data ?? []).map((user) => [user.uid, user]))
  return (orders.data ?? [])
    .map((order) => toOrder(order, companies))
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0) || b.id - a.id)
}

export async function deleteOrder({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_order', { id }, options)), 'Could not delete the order')
}
