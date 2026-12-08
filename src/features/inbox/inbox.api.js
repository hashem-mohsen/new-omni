// =============================================================
// Inbox API – conversation list (phase I-1) + REST actions
// -------------------------------------------------------------
//   getInboxAccounts()  → [{ key, platform, name, detail, online, canStart }]
//                         account filter + New Conversation accounts
//   searchCustomers({ q }) → [conversation]   New Conversation search (same rows as chats)
//   getChat({ chatId })    → conversation     one conversation (/inbox?chat=… links)
//   getChats({ view, sort, q, account, offset })
//                       → { rows: [conversation], total, counts, offset }
//     view:  all | unread | needs_reply | open | pending | resolved | mine
//     sort:  newest | oldest | unread | priority
//     account: an account key ("qr:2012…") or '' for every account
//   setChatStatus(chatId, status)   resolve / reopen (status: open | pending | resolved)
//   getChatActivity({ chatId })
//                       → { events: [{ id, type, text, actor, at }], messages, firstMessageAt }
// Socket.IO (shared/api/socketClient.js):
//   loadConversation({ rowId, chatId, offset })
//                       → { messages (oldest first), total, assigned: [{ uid, name }], agents: [{ uid, name }] }
//                         30 messages a page; offset 30 = the 30 before those
//   assignAgent({ rowId, chatId, agentUid }) → the conversation again (the server's answer)
// Sending messages is not wired yet (its event is not known).
// =============================================================
import { api } from '@/shared/api/apiClient'
import { socketRequest } from '@/shared/api/socketClient'
import { PLATFORM_FROM_CHANNEL } from '@/features/channels/channels.utils'

export const CHATS_PAGE_SIZE = 30
export const MESSAGES_PAGE_SIZE = 30

// Some fields arrive as JSON strings (msgContext of a quoted message, assigned_agent…)
function parseJson(value, fallback) {
  if (typeof value !== 'string') return value ?? fallback
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

const platformOf = (origin) => PLATFORM_FROM_CHANNEL[origin] ?? 'whatsapp'

export async function getInboxAccounts(_params, { signal } = {}) {
  const { data } = await api.get('/api/omni_inbox/accounts', null, { signal })
  return (data ?? []).map((account) => ({
    key: account.key,
    platform: platformOf(account.channel),
    name: account.name,
    detail: account.detail ?? '',
    online: Boolean(account.online),
    canStart: Boolean(account.canStart),
  }))
}

// Last message → list preview { type, text, from, at }
//   text: the body (text), file name (document), caption (image), '' otherwise
//   from: route OUTGOING → 'agent' ("You: …"), INCOMING → 'customer'
//   at:   timestamp is in seconds
function toPreview(message) {
  if (!message) return null
  const type = message.type ?? message.msgContext?.type ?? 'text'
  const content = message.msgContext?.[type] ?? {}
  const text = { text: content.body, document: content.filename, image: content.caption }[type] ?? ''
  return {
    type,
    text: text ?? '',
    from: message.route === 'OUTGOING' ? 'agent' : 'customer',
    at: message.timestamp ? new Date(message.timestamp * 1000).toISOString() : null,
  }
}

// assigned_agent: [] or a JSON string of agents ({ uid, name, … })
const toAgents = (assigned) =>
  (parseJson(assigned, []) ?? []).filter(Boolean).map((agent) => ({ uid: agent.uid, name: agent.name }))
const assigneeName = (assigned) => toAgents(assigned)[0]?.name ?? null

// origin_instance_id is a JSON string – { id, lid, name?, isGroup? }
function isGroupChat(row) {
  try {
    return Boolean(JSON.parse(row.origin_instance_id ?? '{}').isGroup)
  } catch {
    return false
  }
}

function toConversation(row) {
  const group = isGroupChat(row)
  // A group's sender_mobile is the group id, not a phone number
  const phone = row.sender_mobile && !group ? `+${row.sender_mobile}` : ''
  // The customer's picture comes with their own (incoming) messages – in a
  // group that is the member who wrote, so groups get no picture
  const photo = !group && row.last_message?.route === 'INCOMING' ? row.last_message.profileImage || null : null
  return {
    id: row.chat_id,
    rowId: row.id, // numeric id – the socket's load_conversation needs it (phase I-3)
    group,
    contact: { name: row.contact_name || row.sender_name || phone, phone, photo },
    platform: platformOf(row.origin),
    account: { id: row.account_key, name: row.account_name ?? '' },
    status: row.status ?? 'open',
    priority: Boolean(row.priority),
    unread: Number(row.unread_count) || 0,
    assignee: assigneeName(row.assigned_agent),
    updatedAt: row.updatedAt ?? row.createdAt,
    preview: toPreview(row.last_message),
    activity: [],
  }
}

export async function getChats({ view, sort, q, account, offset = 0 }, { signal } = {}) {
  const query = { view, sort, q: q?.trim(), account, limit: CHATS_PAGE_SIZE, offset }
  const { data } = await api.get('/api/omni_inbox/chats', query, { signal })
  return {
    rows: (data.rows ?? []).map(toConversation),
    total: data.total ?? 0,
    counts: data.counts ?? {},
  }
}

export async function setChatStatus(chatId, status) {
  await api.post('/api/omni_inbox/status', { chat_id: chatId, status })
}

// firstMessageAt is in seconds (as a string)
export async function getChatActivity({ chatId }, { signal } = {}) {
  const { data } = await api.get('/api/omni_inbox/activity', { chat_id: chatId }, { signal })
  return {
    events: (data.events ?? []).map((event) => ({
      id: event.id,
      type: event.kind,
      text: event.text,
      actor: event.actor,
      at: new Date(event.createdAt),
    })),
    messages: data.messages ?? 0,
    firstMessageAt: data.firstMessageAt ? new Date(Number(data.firstMessageAt) * 1000).toISOString() : null,
  }
}

// Customers (their conversations) matching a name / number – nothing to ask for an empty query
export async function searchCustomers({ q }, { signal } = {}) {
  const query = q.trim()
  if (!query) return []
  const { data } = await api.get('/api/omni_inbox/customers', { q: query }, { signal })
  return (data ?? []).map(toConversation)
}

// ---------- Socket.IO: messages + assigning ----------

// "report.final.PDF" → "PDF"
const fileKind = (name = '') => (name.includes('.') ? name.split('.').pop().toUpperCase() : '')

// A message → MessageBubble's shape:
//   text  { text } · image { image: { link, caption } } · audio { link }
//   file  { file: { name, kind, link } } (documents)
//   other types show their label as text (inbox.preview.<type>)
// `read` = delivered (✓✓, GAP-IN22). Reactions / quoted replies are not shown (GAP-IN19 / IN20).
function toMessage(message) {
  const type = message.type ?? 'text'
  const content = parseJson(message.msgContext, {})?.[type] ?? {}
  const base = {
    id: message.id,
    from: message.route === 'OUTGOING' ? 'agent' : 'customer',
    at: new Date(Number(message.timestamp) * 1000),
    read: message.status === 'delivered',
  }
  if (type === 'text') return { ...base, type, text: content.body ?? '' }
  if (type === 'image') return { ...base, type, image: { link: content.link, caption: content.caption ?? '' } }
  if (type === 'audio') return { ...base, type, link: content.link }
  if (type === 'document') {
    const name = content.filename || content.caption || ''
    return { ...base, type: 'file', file: { name, kind: fileKind(name), link: content.link } }
  }
  return { ...base, type: 'other', kind: type }
}

function toThread(data) {
  return {
    // The server sends newest first – the chat shows oldest first
    messages: (data.conversation ?? []).map(toMessage).reverse(),
    total: Number(data.total) || 0,
    assigned: toAgents(data.chatInfo?.assigned_agent),
    // agentData also holds private fields (password hash…) – only uid + name are kept
    agents: (data.agentData ?? []).map((agent) => ({ uid: agent.uid, name: agent.name })),
  }
}

export async function loadConversation({ rowId, chatId, offset = 0 }, { signal } = {}) {
  const data = await socketRequest(
    'load_conversation',
    { chat: { id: rowId, chat_id: chatId }, filters: { limit: MESSAGES_PAGE_SIZE, offset } },
    {
      reply: 'load_conversation',
      match: (reply) => reply?.chatInfo?.chat_id === chatId && Number(reply.offset) === offset,
      signal,
    },
  )
  return toThread(data)
}

// The server answers by sending the conversation (first page) again
export async function assignAgent({ chatId, agentUid }) {
  const data = await socketRequest(
    'assign_agent_to_chat',
    { chatId, agentUid },
    { reply: 'load_conversation', match: (reply) => reply?.chatInfo?.chat_id === chatId && Number(reply.offset) === 0 },
  )
  return toThread(data)
}

// One conversation by chat_id – the same row shape as the list
export async function getChat({ chatId }, { signal } = {}) {
  const { data } = await api.get('/api/omni_inbox/chat', { chat_id: chatId }, { signal })
  return toConversation(data)
}
