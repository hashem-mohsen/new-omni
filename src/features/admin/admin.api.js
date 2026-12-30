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
//   getOrders() · deleteOrder    → Billing › Orders
//   getPaymentGateways() · updatePaymentGateways
//                                → Billing › Payment gateways
//   getWebSettings() · updateWebSettings · getLinkLogs · deleteLinkLog
//                                → Channels › WhatsApp
//   updateInstagramSettings      → Channels › Instagram
//   getMessengerConfig() · saveMessengerConfig · getTelegramConfig() ·
//   saveTelegramConfig           → Channels › Messenger / Telegram
//   getFlowTemplates() · addFlowTemplate · updateFlowTemplate · deleteFlowTemplate
//                                → Flow templates
//   getCustomPages() · getLegalPages() · getPageBySlug · updateLegalPage · addPage · deletePage
//                                → Website › Pages
//   getFaqs() · addFaq · updateFaq · deleteFaq
//                                → Website › FAQ
//   getBrands() · addBrandLogo · deleteBrandLogo
//                                → Website › Partners
//   getTestimonials() · addTestimonial · updateTestimonial · deleteTestimonial
//                                → Website › Testimonials
//   getContactLeads() · deleteContactLead
//                                → Website › Contact leads
//   getWebPublic() · updateWebConfig
//                                → Settings › General
//   listThemes() · getTheme · duplicateTheme · deleteTheme · setActiveTheme
//   createTheme · updateTheme · renameTheme · importTheme
//                                → Settings › Appearance
//   getLanguages() · setDefaultLanguage · getTranslation · updateTranslation
//                                → Settings › Languages
//   getSmtp() · updateSmtp · sendTestEmail
//                                → Settings › Email (SMTP)
//   getSocialLogin() · updateSocialLogin
//                                → Settings › Social login
//   getFcmData() · updateFcmData · getFcmSubscribers · sendFcmNotification
//                                → Settings › Push notifications
//   getUpdates()
//                                → Settings › Updates (bottom of the file)
// Every call sends the ADMIN token ('' = none – never the user's token,
// see apiClient); a 401 (or `logout: true`) on a signed-in call signs the
// admin out.
// Rejects with ApiError (`error.message` = backend `msg`).
// =============================================================
import { api, ApiError } from '@/shared/api/apiClient'
import { PLATFORM_UPDATE_CHECK_URL } from '@/config/app.config'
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
// get_orders has no company details (name / email come back null): the
// company is looked up in get_users by `uid` (GAP-O01).
// Status (GAP-O02, decision 2026-12-21): `data` starting with "STRIPE_" is a
// Stripe payment still waiting for confirmation → pending; anything else → paid.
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

const orderStatus = (data) => (typeof data === 'string' && data.startsWith('STRIPE_') ? 'pending' : 'paid')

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
    status: orderStatus(order.data),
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

// ---------- Billing › Payment gateways ----------
// One settings object (the gateways plus QR, FCM, Instagram, Messenger…);
// update_pay_gateway takes the whole object back (GAP-PG01).
export async function getPaymentGateways(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_payment_gateway_admin', null, { ...options, signal }))
  return body.data ?? {}
}

export async function updatePaymentGateways(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_pay_gateway', settings, options)), 'Could not save the payment settings')
}

// ---------- Channels › WhatsApp ----------
// get_web_pvt returns ALL the platform settings in one object (embedded
// signup, payment gateways, Instagram, Messenger, Telegram, FCM…), and
// update_embed_config expects that whole object back – the page edits a few
// fields and sends everything else unchanged.
export async function getWebSettings(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/web/get_web_pvt', null, { ...options, signal }))
  return body.data ?? {}
}

export async function updateWebSettings(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_embed_config', settings, options)), 'Could not save the settings')
}

// WhatsApp click-to-chat links generated on the website
export async function getLinkLogs(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_wa_gen', null, { ...options, signal }))
  return (body.data ?? [])
    .map((log) => ({ id: log.id, email: log.email ?? '', mobile: log.wa_mobile ?? '', message: log.msg ?? '', createdAt: log.createdAt ?? null }))
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0) || b.id - a.id)
}

// "de_wa_den_link" is the real backend path
export async function deleteLinkLog({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/de_wa_den_link', { id }, options)), 'Could not delete the link log')
}

// ---------- Channels › Instagram ----------
// Same get_web_pvt object; update_insta_config also expects all of it back.
// Note the path: /api/web/…, not /api/admin/….
export async function updateInstagramSettings(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/web/update_insta_config', settings, options)), 'Could not save the Instagram settings')
}

// ---------- Channels › Messenger ----------
// GET and POST share /api/messenger/config. The OAuth redirect URL is not in
// the response: it is the webhook URL's base + /callback
// (…/api/messenger/webhook/<token> → …/api/messenger/callback).
export async function getMessengerConfig(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/messenger/config', null, { ...options, signal }))
  const webhookUrl = body.webhookUrl ?? ''
  return {
    appId: body.data?.messenger_app_id ?? '',
    appSecret: body.data?.messenger_app_secret ?? '',
    webhookUrl,
    verifyToken: body.webhookSecret ?? '',
    redirectUrl: webhookUrl ? webhookUrl.replace(/\/webhook\/[^/]*\/?$/, '/callback') : '',
  }
}

export async function saveMessengerConfig({ appId, appSecret }) {
  ensureSuccess(
    await adminCall((options) => api.post('/api/messenger/config', { messenger_app_id: appId, messenger_app_secret: appSecret }, options)),
    'Could not save the Messenger settings',
  )
}

// ---------- Channels › Telegram ----------
export async function getTelegramConfig(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_tele_config', null, { ...options, signal }))
  return { apiId: String(body.data?.teleAppId ?? ''), apiHash: String(body.data?.teleHash ?? '') }
}

export async function saveTelegramConfig({ apiId, apiHash }) {
  ensureSuccess(
    await adminCall((options) => api.post('/api/admin/update_tele_config', { teleAppId: apiId, teleHash: apiHash }, options)),
    'Could not save the Telegram settings',
  )
}

// ---------- Flow templates ----------
// `data` comes back as a JSON string of the flow builder's { nodes, edges };
// add_flow_template takes it as an object. `source` is the template type:
// 'wa_chatbot' | 'webhook_automation'.
function parseFlow(raw) {
  if (raw && typeof raw === 'object') return { nodes: raw.nodes ?? [], edges: raw.edges ?? [] }
  try {
    const flow = JSON.parse(raw)
    return { nodes: flow?.nodes ?? [], edges: flow?.edges ?? [] }
  } catch {
    return { nodes: [], edges: [] }
  }
}

export async function getFlowTemplates(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_flow_templates', null, { ...options, signal }))
  return (body.data ?? [])
    .map((template) => ({
      id: template.id,
      title: template.title ?? '',
      description: template.description ?? '',
      source: template.source ?? '',
      flow: parseFlow(template.data),
      createdAt: template.created_at ?? null,
    }))
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0) || b.id - a.id)
}

export async function addFlowTemplate({ title, description, source, flow }) {
  ensureSuccess(
    await adminCall((options) => api.post('/api/admin/add_flow_template', { title, description, source, data: flow }, options)),
    'Could not add the flow template',
  )
}

// Same body as add_flow_template + the template's id
export async function updateFlowTemplate({ id, title, description, source, flow }) {
  ensureSuccess(
    await adminCall((options) => api.post('/api/admin/update_flow_template', { id, title, description, source, data: flow }, options)),
    'Could not save the flow template',
  )
}

export async function deleteFlowTemplate({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/delete_flow_template', { id }, options)), 'Could not delete the flow template')
}

// ---------- Website › Pages ----------
// get_pages lists the custom pages only; the two legal pages are read by slug.
// Each legal page has its own update endpoint, which takes the whole page.
// No `updatedAt` – pages carry `createdAt` only.
const LEGAL_UPDATE_PATHS = {
  'privacy-policy': '/api/admin/update_privacy_policy',
  'terms-and-conditions': '/api/admin/update_terms',
}

function toPage(page) {
  return {
    id: page.id,
    slug: page.slug ?? '',
    title: page.title ?? '',
    image: page.image ?? '',
    content: page.content ?? '',
    permanent: Number(page.permanent) === 1,
    createdAt: page.createdAt ?? null,
    raw: page,
  }
}

export async function getPageBySlug({ slug }, { signal } = {}) {
  const body = await adminCall((options) => api.post('/api/admin/get_page_slug', { slug }, { ...options, signal }))
  if (!body?.data) throw new ApiError(body?.msg ?? 'Page not found', { status: 404 })
  return toPage(body.data)
}

// Custom pages, newest first (the list shows as soon as this one answers)
export async function getCustomPages(_params, { signal } = {}) {
  const list = await adminCall((options) => api.get('/api/admin/get_pages', null, { ...options, signal }))
  return (list.data ?? [])
    .map(toPage)
    .filter((page) => !page.permanent)
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0) || b.id - a.id)
}

// → { [slug]: page | null } – a missing legal page doesn't fail the others
export async function getLegalPages(_params, { signal } = {}) {
  const slugs = Object.keys(LEGAL_UPDATE_PATHS)
  const pages = await Promise.all(slugs.map((slug) => getPageBySlug({ slug }, { signal }).catch(() => null)))
  return Object.fromEntries(slugs.map((slug, index) => [slug, pages[index]]))
}

// The whole page as get_page_slug returned it, with the new content
export async function updateLegalPage(page, content) {
  const path = LEGAL_UPDATE_PATHS[page.slug]
  ensureSuccess(await adminCall((options) => api.post(path, { ...page.raw, content }, options)), 'Could not save the page')
}

// multipart: file (optional cover), title, content, slug
export async function addPage({ title, slug, content, file }) {
  const form = new FormData()
  if (file) form.append('file', file)
  form.append('title', title)
  form.append('content', content)
  form.append('slug', slug)
  ensureSuccess(await adminCall((options) => api.post('/api/admin/add_page', form, options)), 'Could not add the page')
}

export async function deletePage({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_page', { id }, options)), 'Could not delete the page')
}

// ---------- Website › FAQ ----------
// get_faq comes back oldest first – the order the website shows them (GAP-003)
export async function getFaqs(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_faq', null, { ...options, signal }))
  return (body.data ?? []).map((faq) => ({ id: faq.id, question: faq.question ?? '', answer: faq.answer ?? '' }))
}

export async function addFaq({ question, answer }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/add_faq', { question, answer }, options)), 'Could not add the question')
}

// Same body as add_faq + the question's id
export async function updateFaq({ id, question, answer }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_faq', { id, question, answer }, options)), 'Could not save the question')
}

export async function deleteFaq({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_faq', { id }, options)), 'Could not delete the question')
}

// ---------- Website › Partners ----------
// get_brands: { id, filename (stored name – the original isn't kept), createdAt },
// oldest first = the order of the website's "Trusted by" strip (GAP-P05)
export async function getBrands(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_brands', null, { ...options, signal }))
  return (body.data ?? []).map((brand) => ({ id: brand.id, filename: brand.filename ?? '', createdAt: brand.createdAt ?? null }))
}

// multipart: file · onProgress(0–100) follows the upload
export async function addBrandLogo(file, { onProgress } = {}) {
  const form = new FormData()
  form.append('file', file)
  ensureSuccess(
    await adminCall((options) => api.post('/api/admin/add_brand_image', form, { ...options, onUploadProgress: onProgress })),
    'Could not upload the logo',
  )
}

export async function deleteBrandLogo({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_brand_logo', { id }, options)), 'Could not delete the logo')
}

// ---------- Website › Testimonials ----------
// get_testi, in the order it comes back (GAP-T06). The quote is sent and
// kept exactly as typed – the UI adds the quotation marks (GAP-T01).
export async function getTestimonials(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_testi', null, { ...options, signal }))
  return (body.data ?? []).map((item) => ({
    id: item.id,
    title: item.title ?? '',
    quote: item.description ?? '',
    name: item.reviewer_name ?? '',
    position: item.reviewer_position ?? '',
  }))
}

const testimonialBody = ({ title, quote, name, position }) => ({ title, description: quote, reviewer_name: name, reviewer_position: position })

export async function addTestimonial(testimonial) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/add_testimonial', testimonialBody(testimonial), options)), 'Could not add the testimonial')
}

// Same body as add_testimonial + the testimonial's id
export async function updateTestimonial({ id, ...testimonial }) {
  ensureSuccess(
    await adminCall((options) => api.post('/api/admin/update_testimonial', { id, ...testimonialBody(testimonial) }, options)),
    'Could not save the testimonial',
  )
}

export async function deleteTestimonial({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_testi', { id }, options)), 'Could not delete the testimonial')
}

// ---------- Website › Contact leads ----------
// Newest first (GAP-L03). Names and emails are shown as stored (GAP-L02).
export async function getContactLeads(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_contact_leads', null, { ...options, signal }))
  return (body.data ?? [])
    .map((lead) => ({
      id: lead.id,
      name: (lead.name ?? '').trim(),
      email: (lead.email ?? '').trim(),
      mobile: (lead.mobile ?? '').trim(),
      message: lead.content ?? '',
      createdAt: lead.createdAt ?? null,
    }))
    .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0) || b.id - a.id)
}

// "del_cotact_entry" is the real backend path
export async function deleteContactLead({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/del_cotact_entry', { id }, options)), 'Could not delete the message')
}

// ---------- Settings › General ----------
// get_web_public returns the website basics (plus social-login keys the
// General page does not touch).
export async function getWebPublic(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_web_public', null, { ...options, signal }))
  return body.data ?? {}
}

// multipart: `file` (new logo, optional) + the General fields (GAP-G08).
// `logo` is always the saved file name. Note the path: /api/web/….
export async function updateWebConfig(fields, file) {
  const form = new FormData()
  if (file) form.append('file', file)
  Object.entries(fields).forEach(([key, value]) => form.append(key, value ?? ''))
  ensureSuccess(await adminCall((options) => api.post('/api/web/update_web_config', form, options)), 'Could not save the settings')
}

// ---------- Settings › Appearance ----------
// Paths are /api/theme/… and carry the theme id; GET for reads, POST for
// the rest (GAP-E15). list-themes has no themeData – get-theme returns it
// as `data` itself.
const themePath = (action, id) => `/api/theme/${action}/${encodeURIComponent(id)}`

const toTheme = (theme) => ({
  id: theme.id,
  name: theme.name ?? '',
  description: theme.description ?? '',
  isProtected: Boolean(theme.isProtected),
  isActive: Boolean(theme.isActive),
  updatedAt: theme.updatedAt ?? theme.createdAt ?? null,
})

export async function listThemes(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/theme/list-themes', null, { ...options, signal }))
  return (body.data ?? []).map(toTheme)
}

export async function getTheme({ id }, { signal } = {}) {
  const body = ensureSuccess(await adminCall((options) => api.get(themePath('get-theme', id), null, { ...options, signal })), 'Could not load the theme')
  return body.data ?? {}
}

export async function duplicateTheme({ id, name }) {
  const body = ensureSuccess(await adminCall((options) => api.post(themePath('duplicate-theme', id), { name }, options)), 'Could not duplicate the theme')
  return toTheme(body.data ?? {})
}

export async function deleteTheme({ id }) {
  ensureSuccess(await adminCall((options) => api.post(themePath('delete-theme', id), {}, options)), 'Could not delete the theme')
}

export async function setActiveTheme({ id }) {
  ensureSuccess(await adminCall((options) => api.post('/api/theme/set-active-theme', { themeId: id }, options)), 'Could not activate the theme')
}

// New theme = a copy of cloneFromId with a name and description
export async function createTheme({ cloneFromId, name, description }) {
  const body = ensureSuccess(await adminCall((options) => api.post('/api/theme/create-theme', { cloneFromId, name, description }, options)), 'Could not create the theme')
  return toTheme(body.data ?? {})
}

export async function updateTheme({ id, themeData }) {
  ensureSuccess(await adminCall((options) => api.post(themePath('update-theme', id), { themeData }, options)), 'Could not save the theme')
}

export async function renameTheme({ id, name, description }) {
  ensureSuccess(await adminCall((options) => api.post(themePath('rename-theme', id), { name, description }, options)), 'Could not rename the theme')
}

export async function importTheme({ name, description, themeData }) {
  const body = ensureSuccess(await adminCall((options) => api.post('/api/theme/import-theme', { name, description, themeData }, options)), 'Could not import the theme')
  return { id: body.data?.id }
}

// ---------- Settings › Languages ----------
// The backend names a language by its file name without ".json"
// ("English", "Lang-Arabic") – that is the `code` every call takes.
// These files hold the old web app's texts; this app's own texts stay in
// src/locales (GAP-LG13).
export async function getLanguages(_params, { signal } = {}) {
  const [list, preferred] = await Promise.all([
    adminCall((options) => api.get('/api/web/get-all-translation-name', null, { ...options, signal })),
    adminCall((options) => api.get('/api/web/get-default-language', null, { ...options, signal })),
  ])
  return {
    files: (list.data ?? []).filter((file) => typeof file === 'string'),
    defaultCode: typeof preferred.default === 'string' ? preferred.default : '',
  }
}

export async function setDefaultLanguage({ code }) {
  ensureSuccess(await adminCall((options) => api.post('/api/web/set-default-language', { code }, options)), 'Could not set the default language')
}

// { key: text } – the whole file
export async function getTranslation({ code }, { signal } = {}) {
  const body = ensureSuccess(await adminCall((options) => api.get('/api/web/get-one-translation', { code }, { ...options, signal })), 'Could not load the translations')
  return body.data && typeof body.data === 'object' ? body.data : {}
}

// Sends the whole file back
export async function updateTranslation({ code, json }) {
  ensureSuccess(await adminCall((options) => api.post('/api/web/update-one-translation', { code, updatedjson: json }, options)), 'Could not save the translations')
}

// ---------- Settings › Email (SMTP) ----------
// { id, email, username, host, port, password, createdAt } – update_smtp and
// send_test_email take the whole object back (the test with `to` added).
export async function getSmtp(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_smtp', null, { ...options, signal }))
  return body.data ?? {}
}

export async function updateSmtp(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_smtp', settings, options)), 'Could not save the email settings')
}

export async function sendTestEmail(settings, to) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/send_test_email', { ...settings, to }, options)), 'Could not send the test email')
}

// ---------- Settings › Social login ----------
// The web settings object (google_client_id, google_login_active,
// fb_login_app_id, fb_login_app_sec, fb_login_active…); update_social_login
// takes the whole object back.
export async function getSocialLogin(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_social_login', null, { ...options, signal }))
  return body.data ?? {}
}

export async function updateSocialLogin(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_social_login', settings, options)), 'Could not save the social login settings')
}

// ---------- Settings › Push notifications ----------
// { fcm_apiKey, fcm_authDomain, fcm_projectId, fcm_storageBucket,
// fcm_messagingSenderId, fcm_appId, fcm_measurementId, fcm_vapidKey,
// fcm_clientEmail, fcm_privateKey } – update_fcm_data takes them all back.
export async function getFcmData(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_fcm_data', null, { ...options, signal }))
  return body.data ?? {}
}

export async function updateFcmData(settings) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/update_fcm_data', settings, options)), 'Could not save the push settings')
}

// [{ id, uid, token, userEmail, userName, userType }]
export async function getFcmSubscribers(_params, { signal } = {}) {
  const body = await adminCall((options) => api.get('/api/admin/get_fcm_subs', null, { ...options, signal }))
  return Array.isArray(body.data) ? body.data : []
}

// { audienceType, notification: { title, body, clickUrl }, targetUsers, tokens, totalRecipients }
export async function sendFcmNotification(payload) {
  ensureSuccess(await adminCall((options) => api.post('/api/admin/send_fcm_manul', payload, options)), 'Could not send the notification')
}

// ---------- Settings › Updates ----------
// update_to_be_shown (our server) → { show }; check_update_whatscrm (the
// vendor's server, PLATFORM_UPDATE_CHECK_URL) → the latest version + every
// version's changelog, newest first. The installed version is in neither
// (PLATFORM_VERSION in app.config, GAP-U01).
// The vendor call is a plain fetch: no token goes to a third-party server.
async function checkVendorUpdates(signal) {
  let response
  try {
    response = await fetch(PLATFORM_UPDATE_CHECK_URL, { headers: { Accept: 'application/json' }, signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(error.message, { status: 0 })
  }
  const json = await response.json().catch(() => null)
  if (!response.ok || !json || json.success === false) throw new ApiError(json?.msg ?? 'Could not check for updates', { status: response.status })
  return json
}

export async function getUpdates(_params, { signal } = {}) {
  const [flag, check] = await Promise.all([adminCall((options) => api.get('/api/web/update_to_be_shown', null, { ...options, signal })), checkVendorUpdates(signal)])
  return {
    show: flag.show !== false,
    latest: typeof check.version === 'string' ? check.version : '',
    changelogs: (check.changelogs ?? []).map((entry) => ({
      version: String(entry.version ?? ''),
      date: String(entry.date ?? ''),
      changes: (entry.changes ?? []).map(String),
    })),
  }
}
