// =============================================================
// Automation – mock data (Figma "Automation") until the API is ready
// -------------------------------------------------------------
//   NUMBERS        WhatsApp numbers a flow / chatbot / template runs on
//   IG_ACCOUNTS    Instagram accounts for Comment to DM rules
//   POSTS          latest posts of an account (Comment to DM "Specific posts")
//   SHEETS_ACCOUNTS / SPREADSHEETS   Google Sheets step options
//   FIELDS         contact fields a question can "Save answer as"
//   FLOWS          visual workflows   { id, name, description, channel, status,
//                                       editedAt, editedBy, tree }
//   CHATBOTS       chatbots           (same shape as flows)
//   RULES          comment rules      { id, name, description, accountId, scope,
//                                       postIds, keywords, message, linkText,
//                                       linkUrl, status, editedAt }
//   TEMPLATES      template library   { id, category, icon, steps: [type] }
//                  (names / descriptions / step texts are translated:
//                   automation.library.items.<id>.*)
// A `tree` is the canvas: nested nodes
//   { id, type, title, text, next, branches?: [{ id, label, next }], …config }
// Names and texts typed by the workspace are not translated.
// =============================================================

export const NUMBERS = [
  { id: 'support', name: 'Customer Support', phone: '+97145550101' },
  { id: 'sales', name: 'Sales line', phone: '+97145550202' },
]

export const IG_ACCOUNTS = [
  { id: 'nileretail', handle: '@nileretail' },
  { id: 'offers', handle: '@nileretail.offers' },
]

export const POSTS = [
  { id: 'p1', tone: 'deep' },
  { id: 'p2', tone: 'mid' },
  { id: 'p3', tone: 'light' },
  { id: 'p4', tone: 'deep' },
]

export const SHEETS_ACCOUNTS = ['nile.ops@gmail.com', 'sales@nileretail.com']
export const SPREADSHEETS = ['Orders', 'Leads', 'Quote requests', 'Appointments']

export const FIELDS = [
  { id: 'service', label: 'Requested service' },
  { id: 'orderNumber', label: 'Order number' },
  { id: 'fullName', label: 'Full name' },
  { id: 'phone', label: 'Phone number' },
  { id: 'email', label: 'Email' },
]

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString()
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString()

// ---------- Tree builders ----------
let seq = 0
const uid = () => `m${++seq}`
export const makeNode = (type, props = {}) => ({ id: uid(), type, title: '', text: '', next: null, ...props })
const chain = (...nodes) => {
  nodes.reduce((previous, current) => {
    previous.next = current
    return current
  })
  return nodes[0]
}
const branch = (label, next = null) => ({ id: uid(), label, next })
const question = (title, text, labels, nexts = [], extra = {}) =>
  makeNode('question', {
    title,
    text,
    answerType: 'buttons',
    buttons: labels,
    branches: labels.map((label, index) => branch(label, nexts[index] ?? null)),
    field: '',
    timeout: 'none',
    ...extra,
  })

// Figma "Flow editor (canvas)" – New WhatsApp lead routing
export function leadRoutingTree({ ai = false } = {}) {
  const mark = (node) => (ai ? { ...node, ai: true } : node)
  const orders = chain(
    mark(makeNode('question', { title: 'Ask for order number', text: 'What’s your order number?', answerType: 'text', field: 'orderNumber', timeout: 'none' })),
    mark(makeNode('sheets', { account: SHEETS_ACCOUNTS[0], spreadsheet: 'Orders', columns: 'Order number, phone, name' })),
    mark(makeNode('message', { title: 'Confirm to customer', text: 'We’ve got your request.' })),
  )
  return chain(
    mark(makeNode('trigger', { trigger: 'conversation', text: 'WhatsApp · Customer Support' })),
    mark(makeNode('message', { title: 'Welcome message', text: 'Hi! Thanks for contacting Nile Retail.' })),
    mark(
      question('Which service do you need?', 'Which service do you need today?', ['Sales', 'Support', 'Orders'], [
        mark(makeNode('assign', { title: 'Assign to Sales team', text: 'Next available agent' })),
        mark(makeNode('assign', { title: 'Assign to Support team', text: 'VIPs go to their agent' })),
        orders,
      ], { field: 'service', timeout: 'support10' }),
    ),
  )
}

// Figma "Chatbot builder" – Welcome & service menu
export function welcomeMenuTree({ ai = false } = {}) {
  const mark = (node) => (ai ? { ...node, ai: true } : node)
  const faqs = chain(
    mark(question('Pick a question', 'Pick a question: Delivery times, Returns or Payment.', ['Delivery', 'Returns', 'Payment'])),
  )
  faqs.branches[0].next = chain(
    mark(makeNode('message', { title: 'FAQ answer', text: 'Orders arrive in 2–4 working days.' })),
    mark(question('Was this helpful?', 'Was this helpful?', ['Yes', 'Talk to a person'])),
  )
  return chain(
    mark(makeNode('trigger', { trigger: 'keyword', title: 'First message or “menu”', text: 'WhatsApp · Customer Support', sample: 'Hi' })),
    mark(
      question('Welcome & menu', 'Hi! Welcome to Nile Retail. How can we help you today?', ['Our services', 'FAQs', 'Talk to a person'], [
        mark(makeNode('message', { title: 'Our services', text: 'Home delivery, installation and 1-year warranty on every order.' })),
        faqs,
        mark(makeNode('assign', { title: 'Talk to a person', text: 'Assign to Support team' })),
      ]),
    ),
  )
}

// A straight chain: trigger + steps ([type, title, text, extra?])
function simpleTree(trigger, triggerText, steps) {
  return chain(
    makeNode('trigger', { trigger, text: triggerText }),
    ...steps.map(([type, title, text, extra]) => makeNode(type, { title, text, ...(type === 'question' ? { answerType: 'text', field: '', timeout: 'none' } : {}), ...extra })),
  )
}

// ---------- Flows (14: 9 active · 2 paused · 3 draft) ----------
const flow = (id, name, description, channel, status, editedAt, editedBy, tree) => ({ id, name, description, channel, status, editedAt, editedBy, tree })

export const FLOWS = [
  flow('f1', 'New WhatsApp lead routing', 'Asks the service, routes to the right team', 'whatsapp', 'active', minutesAgo(45), 'Sara Hassan', leadRoutingTree()),
  flow('f2', 'Quote request → Google Sheets', 'Saves every quote request to a sheet', 'whatsapp', 'active', daysAgo(17), 'Amina Khalil',
    simpleTree('form', 'WhatsApp form · Quote request', [['sheets', '', '', { account: SHEETS_ACCOUNTS[0], spreadsheet: 'Quote requests', columns: 'Name, phone, product' }], ['message', 'Thank the customer', 'Thanks! We’ll send your quote shortly.']])),
  flow('f3', 'Order shipped notification', 'Sends the tracking template', 'whatsapp', 'active', daysAgo(19), 'Yousef Karim',
    simpleTree('webhook', 'Store · order.shipped', [['template', 'Tracking template', 'Your order is on its way! Track it here: {{1}}']])),
  flow('f4', 'Instagram DM welcome', 'Greets and collects the request', 'instagram', 'active', daysAgo(21), 'Maya Chen',
    simpleTree('conversation', 'Instagram · @nileretail', [['message', 'Welcome message', 'Hey! Thanks for reaching out.'], ['question', 'Ask the request', 'How can we help you today?']])),
  flow('f5', 'Messenger support intake', 'Collects order number, assigns agent', 'messenger', 'active', daysAgo(23), 'Daniel Brooks',
    simpleTree('conversation', 'Messenger · Nile Retail', [['question', 'Ask for order number', 'What’s your order number?', { field: 'orderNumber' }], ['assign', 'Assign to Support team', 'Next available agent']])),
  flow('f6', 'Appointment confirmation', 'Confirms booking by email', 'whatsapp', 'paused', daysAgo(29), 'Sara Hassan',
    simpleTree('form', 'WhatsApp form · Booking', [['email', 'Send confirmation email', 'Your appointment is confirmed.']])),
  flow('f7', 'Abandoned cart follow-up', 'Reminds the customer after 2 hours', 'whatsapp', 'draft', daysAgo(32), 'Amina Khalil',
    simpleTree('webhook', 'Store · cart.abandoned', [['wait', 'Wait 2 hours', '2 hours'], ['template', 'Cart reminder', 'You left something in your cart!']])),
  flow('f8', 'VIP customer routing', 'Sends VIP customers to their agent', 'whatsapp', 'active', daysAgo(34), 'Yousef Karim',
    simpleTree('conversation', 'WhatsApp · Customer Support', [['condition', 'Is VIP?', 'Label is VIP'], ['assign', 'Assign to their agent', 'Owner of the contact']])),
  flow('f9', 'Payment received', 'Thanks the customer after payment', 'whatsapp', 'active', daysAgo(36), 'Maya Chen',
    simpleTree('webhook', 'Store · payment.received', [['template', 'Payment receipt', 'We received your payment. Thank you!']])),
  flow('f10', 'Lead form → task', 'Creates a follow-up task for sales', 'whatsapp', 'active', daysAgo(40), 'Daniel Brooks',
    simpleTree('form', 'WhatsApp form · Contact us', [['task', 'Create follow-up task', 'Call the lead within 24 hours'], ['label', 'Add “Lead” label', 'Lead']])),
  flow('f11', 'After-hours reply', 'Answers outside working hours', 'whatsapp', 'active', daysAgo(44), 'Sara Hassan',
    simpleTree('conversation', 'WhatsApp · Sales line', [['condition', 'Outside working hours?', 'Sun–Thu, 9:00–18:00'], ['message', 'After-hours message', 'We’re closed now and will reply tomorrow morning.']])),
  flow('f12', 'Delivery feedback', 'Asks for a rating after delivery', 'whatsapp', 'paused', daysAgo(50), 'Amina Khalil',
    simpleTree('webhook', 'Store · order.delivered', [['wait', 'Wait 1 day', '1 day'], ['question', 'Ask for a rating', 'How was your delivery? Rate us 1–5.']])),
  flow('f13', 'Return request intake', 'Collects order and return reason', 'instagram', 'draft', daysAgo(55), 'Yousef Karim',
    simpleTree('conversation', 'Instagram · @nileretail', [['question', 'Ask for order number', 'What’s your order number?', { field: 'orderNumber' }], ['http', 'Create return in store', 'POST /returns']])),
  flow('f14', 'Webhook → CRM sync', 'Sends new contacts to the CRM', 'whatsapp', 'draft', daysAgo(61), 'Maya Chen',
    simpleTree('webhook', 'CRM · contact.created', [['http', 'Send to CRM', 'POST /contacts']])),
]

// ---------- Chatbots (7: 5 active · 2 draft) ----------
const botTree = (triggerText, steps) => {
  const tree = simpleTree('keyword', triggerText, steps)
  tree.title = 'First message'
  tree.sample = 'Hi'
  return tree
}

export const CHATBOTS = [
  flow('b1', 'Welcome & service menu', 'Greets and presents your services', 'whatsapp', 'active', minutesAgo(30), 'Sara Hassan', welcomeMenuTree()),
  flow('b2', 'FAQ assistant', 'Answers the most common questions', 'whatsapp', 'active', daysAgo(16), 'Amina Khalil',
    botTree('WhatsApp · Customer Support', [['message', 'Greeting', 'Hi! Ask me anything about orders, delivery or returns.'], ['question', 'Ask the question', 'What would you like to know?'], ['message', 'Answer', 'Here’s what I found.']])),
  flow('b3', 'Instagram DM greeter', 'Welcomes new DMs, asks the request', 'instagram', 'active', daysAgo(18), 'Maya Chen',
    botTree('Instagram · @nileretail', [['message', 'Welcome', 'Hey! Thanks for the message.'], ['question', 'Ask the request', 'How can we help?']])),
  flow('b4', 'Messenger lead intake', 'Collects name, need and phone', 'messenger', 'active', daysAgo(20), 'Yousef Karim',
    botTree('Messenger · Nile Retail', [['question', 'Ask for name', 'What’s your name?', { field: 'fullName' }], ['question', 'Ask the need', 'What are you looking for?'], ['question', 'Ask for phone', 'What’s the best number to reach you?', { field: 'phone' }]])),
  flow('b5', 'Telegram support menu', 'Routes to sales or support', 'telegram', 'active', daysAgo(25), 'Daniel Brooks',
    botTree('Telegram · Nile Retail', [['message', 'Welcome', 'Welcome to Nile Retail support.'], ['assign', 'Assign to Support team', 'Next available agent']])),
  flow('b6', 'Ramadan offers bot', 'Shares offers and collects interest', 'whatsapp', 'draft', daysAgo(29), 'Sara Hassan',
    botTree('WhatsApp · Sales line', [['message', 'Offers', 'Ramadan Kareem! Here are this week’s offers.'], ['question', 'Ask interest', 'Which offer interests you?']])),
  flow('b7', 'Returns intake', 'Collects order and return reason', 'whatsapp', 'draft', daysAgo(33), 'Amina Khalil',
    botTree('WhatsApp · Customer Support', [['question', 'Ask for order number', 'What’s your order number?', { field: 'orderNumber' }], ['question', 'Ask the reason', 'Why are you returning it?'], ['assign', 'Assign to Returns team', 'Returns team']])),
]

// ---------- Comment to DM rules (5: 3 active · 1 paused · 1 draft) ----------
const rule = (id, name, description, accountId, keywords, status, editedAt, extra = {}) => ({
  id,
  name,
  description,
  accountId,
  scope: 'any',
  postIds: [],
  keywords,
  message: 'Hi! Thanks for your comment 😊 Here’s our latest price list. Reply here if you have any questions.',
  linkText: '',
  linkUrl: '',
  status,
  editedAt,
  ...extra,
})

export const RULES = [
  rule('r1', 'Price inquiries', 'DMs the price list to commenters', 'nileretail', ['price', 'how much'], 'active', minutesAgo(60), {
    scope: 'specific',
    postIds: ['p1', 'p2'],
    linkText: 'View price list',
    linkUrl: 'nileretail.com/prices',
  }),
  rule('r2', 'Ramadan collection post', 'Sends the collection link', 'nileretail', ['ramadan', 'link'], 'active', daysAgo(17), { message: 'Here’s the Ramadan collection 🌙', linkText: 'Shop the collection', linkUrl: 'nileretail.com/ramadan' }),
  rule('r3', 'Giveaway entries', 'Confirms entry and shares the rules', 'offers', ['join', 'me'], 'active', daysAgo(21), { message: 'You’re in! Here are the giveaway rules.' }),
  rule('r4', 'Size questions', 'Sends the size guide', 'nileretail', ['size'], 'paused', daysAgo(27), { message: 'Here’s our size guide 📏' }),
  rule('r5', 'Winter drop teaser', 'Shares early access details', 'offers', ['winter'], 'draft', daysAgo(31), { message: 'Get early access to the winter drop.' }),
]

// ---------- Template library (11: 6 chatbots · 5 external events) ----------
// steps → the node type of each step; its text is automation.library.items.<id>.steps.<n>
export const TEMPLATES = [
  { id: 'intake', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'message', 'question', 'question', 'condition', 'assign', 'message'] },
  { id: 'serviceMenu', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'message', 'question', 'message', 'message', 'message', 'question', 'assign', 'message'] },
  { id: 'appointment', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'message', 'question', 'question', 'question', 'message'] },
  { id: 'orderStatus', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'question', 'http', 'message'] },
  { id: 'leadCapture', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'message', 'question', 'question', 'label'] },
  { id: 'feedback', category: 'chatbot', icon: 'whatsapp', steps: ['trigger', 'question', 'condition', 'message', 'task'] },
  { id: 'newOrder', category: 'event', icon: 'braces', steps: ['trigger', 'condition', 'template'] },
  { id: 'formToSheets', category: 'event', icon: 'google', steps: ['trigger', 'sheets'] },
  { id: 'calendarReminder', category: 'event', icon: 'google', steps: ['trigger', 'wait', 'template'] },
  { id: 'abandonedCart', category: 'event', icon: 'braces', steps: ['trigger', 'wait', 'template'] },
  { id: 'paymentReceived', category: 'event', icon: 'braces', steps: ['trigger', 'template'] },
]
