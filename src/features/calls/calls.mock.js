// =============================================================
// Calls – mock data (Figma "Calls") until the API is ready
// -------------------------------------------------------------
//   NUMBERS   WhatsApp numbers the voice agent can answer
//   FIELDS    customer details a flow can collect ("Save the answer as")
//   FLOWS     call flows: steps [{ id, type: say|ask|end, title, text, field?, required? }]
//   LOGS      handled calls (read-only): caller, flow, duration, status, collected, steps
//   SETTINGS  the voice agent (Call settings)
// Callers that are contacts carry `contactId` (Contacts mock) – the others
// (unknown / not saved yet) can't be opened as a contact (decision C-06).
// Names, flow names and field labels are workspace data – not translated.
// =============================================================

export const NUMBERS = [
  { id: 'support', name: 'Customer Support', phone: '+97145550101' },
  { id: 'sales', name: 'Sales line', phone: '+97145550202' },
]

export const FIELDS = [
  { id: 'fullName', label: 'Full name' },
  { id: 'phone', label: 'Phone number' },
  { id: 'orderNumber', label: 'Order number' },
  { id: 'city', label: 'City' },
  { id: 'service', label: 'Service' },
  { id: 'date', label: 'Preferred date' },
  { id: 'need', label: 'Need' },
  { id: 'budget', label: 'Budget' },
  { id: 'address', label: 'Address' },
  { id: 'timeSlot', label: 'Time slot' },
  { id: 'reason', label: 'Reason' },
  { id: 'interest', label: 'Interest' },
]

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString()
const dayAt = (days, hours, minutes = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

let stepId = 0
const say = (title, text) => ({ id: `s${++stepId}`, type: 'say', title, text })
const ask = (field, text) => ({ id: `s${++stepId}`, type: 'ask', title: '', text, field, required: true })
const end = (text = 'Thanks for calling. Goodbye!') => ({ id: `s${++stepId}`, type: 'end', title: 'End call', text })

export const FLOWS = [
  {
    id: 'f1',
    name: 'Order status intake',
    numberId: 'support',
    language: 'ar',
    status: 'active',
    editedAt: minutesAgo(90),
    editedBy: 'Sara Hassan',
    steps: [
      say('Greeting', 'Hello, thank you for calling Nile Retail. I can help you check your order.'),
      ask('orderNumber', 'What’s your order number? You’ll find it in your confirmation message.'),
      ask('fullName', 'May I have your full name?'),
      say('Order status', 'Shares the order status from your connected system.'),
      end(),
    ],
  },
  {
    id: 'f2',
    name: 'Appointment booking',
    numberId: 'sales',
    language: 'ar',
    status: 'active',
    editedAt: dayAt(-14, 11),
    editedBy: 'Amina Khalil',
    steps: [
      say('Greeting', 'Hello, thanks for calling. Let’s book your appointment.'),
      ask('service', 'Which service would you like to book?'),
      ask('date', 'Which day works best for you?'),
      ask('timeSlot', 'Morning or evening?'),
      ask('fullName', 'May I have your full name?'),
      ask('phone', 'Is this the best number to reach you?'),
      say('Confirmation', 'Confirms the booking details back to the customer.'),
      end(),
    ],
  },
  {
    id: 'f3',
    name: 'Lead qualification',
    numberId: 'sales',
    language: 'en',
    status: 'active',
    editedAt: dayAt(-18, 15),
    editedBy: 'Yousef Karim',
    steps: [
      say('Greeting', 'Hi! Thanks for your interest in Nile Retail.'),
      ask('need', 'What are you looking for today?'),
      ask('budget', 'Do you have a budget in mind?'),
      ask('city', 'Which city are you in?'),
      end('Thanks! Our team will contact you shortly.'),
    ],
  },
  {
    id: 'f4',
    name: 'Delivery confirmation',
    numberId: 'support',
    language: 'ar',
    status: 'active',
    editedAt: dayAt(-20, 10),
    editedBy: 'Sara Hassan',
    steps: [
      say('Greeting', 'Hello, we’re calling about your delivery.'),
      ask('address', 'Can you confirm your delivery address?'),
      ask('timeSlot', 'Which time slot suits you?'),
      end(),
    ],
  },
  {
    id: 'f5',
    name: 'Returns & exchanges',
    numberId: null,
    language: 'ar',
    status: 'draft',
    editedAt: dayAt(-26, 12),
    editedBy: 'Maya Chen',
    steps: [
      say('Greeting', 'Hello, I can help you with a return or exchange.'),
      ask('orderNumber', 'What’s your order number?'),
      ask('reason', 'Why would you like to return it?'),
      say('Policy', 'Explains the return policy.'),
      ask('fullName', 'May I have your full name?'),
      ask('phone', 'What number can we reach you on?'),
      end(),
    ],
  },
  {
    id: 'f6',
    name: 'Ramadan offers',
    numberId: null,
    language: 'ar',
    status: 'draft',
    editedAt: dayAt(-31, 9),
    editedBy: 'Daniel Brooks',
    steps: [
      say('Offers', 'Shares this week’s Ramadan offers.'),
      ask('interest', 'Which offer are you interested in?'),
      end(),
    ],
  },
]

const steps = (...list) => list.map(([text, at], index) => ({ id: `st${index}`, text, at }))

export const LOGS = [
  {
    id: 'l1',
    caller: 'Lena Ortiz',
    phone: '+971504128890',
    contactId: 'c1',
    flowId: 'f1',
    numberId: 'support',
    duration: 161,
    status: 'completed',
    at: dayAt(0, 14, 32),
    collected: [
      { label: 'Full name', value: 'Lena Ortiz' },
      { label: 'Order number', value: 'NR-49291' },
      { label: 'Callback needed', value: 'No' },
    ],
    steps: steps(
      ['Greeting played', 0],
      ['Asked for the order number', 9],
      ['Collected “NR-49291”', 31],
      ['Shared the order status', 52],
      ['Call ended by the customer', 161],
    ),
  },
  {
    id: 'l2',
    caller: 'Amira Hassan',
    phone: '+201120162200',
    contactId: 'c3',
    flowId: 'f2',
    numberId: 'sales',
    duration: 245,
    status: 'completed',
    at: dayAt(0, 13, 18),
    collected: [
      { label: 'Service', value: 'Home consultation' },
      { label: 'Preferred date', value: 'Saturday, morning' },
      { label: 'Full name', value: 'Amira Hassan' },
    ],
    steps: steps(['Greeting played', 0], ['Collected the service', 22], ['Collected the date', 75], ['Booking confirmed', 230], ['Call ended by the agent', 245]),
  },
  {
    id: 'l3',
    caller: null,
    phone: '+966548801290',
    contactId: null,
    flowId: 'f3',
    numberId: 'sales',
    duration: 0,
    status: 'missed',
    at: dayAt(0, 12, 47),
    collected: [],
    steps: steps(['Incoming call – not answered', 0]),
  },
  {
    id: 'l4',
    caller: 'Olivia Martin',
    phone: '+966552104471',
    contactId: 'c5',
    flowId: 'f4',
    numberId: 'support',
    duration: 72,
    status: 'completed',
    at: dayAt(0, 11, 6),
    collected: [
      { label: 'Address', value: 'King Fahd Rd, Riyadh' },
      { label: 'Time slot', value: '4–6 PM' },
    ],
    steps: steps(['Greeting played', 0], ['Address confirmed', 28], ['Time slot confirmed', 55], ['Call ended by the customer', 72]),
  },
  {
    id: 'l5',
    caller: 'Karim Adel',
    phone: '+201005547712',
    contactId: null,
    flowId: 'f1',
    numberId: 'support',
    duration: 18,
    status: 'failed',
    at: dayAt(-1, 22, 15),
    collected: [],
    steps: steps(['Greeting played', 0], ['Call dropped – connection lost', 18]),
  },
  {
    id: 'l6',
    caller: 'Noah Williams',
    phone: '+971523016650',
    contactId: 'c4',
    flowId: 'f3',
    numberId: 'sales',
    duration: 207,
    status: 'completed',
    at: dayAt(-1, 18, 40),
    collected: [
      { label: 'Need', value: 'Office furniture' },
      { label: 'Budget', value: '$5,000' },
      { label: 'City', value: 'Alexandria' },
    ],
    steps: steps(['Greeting played', 0], ['Collected the need', 30], ['Collected the budget', 98], ['Collected the city', 160], ['Call ended by the agent', 207]),
  },
  {
    id: 'l7',
    caller: 'Huda Saleh',
    phone: '+966507710034',
    contactId: null,
    flowId: 'f2',
    numberId: 'sales',
    duration: 0,
    status: 'missed',
    at: dayAt(-1, 9, 41),
    collected: [],
    steps: steps(['Incoming call – not answered', 0]),
  },
]

// Workspace totals (the list is one page) – Figma tab / filter counts
export const SUMMARY = {
  total: 312,
  completed: 268,
  missed: 31,
  failed: 13,
  flows: { f1: 124, f2: 88, f3: 63, f4: 37 },
  thisMonth: 312,
}

export const SETTINGS = {
  activated: true,
  agentName: 'Nile Assistant',
  language: 'ar',
  numberId: 'support',
  defaultFlowId: 'f1',
  greeting:
    'Hello, thank you for calling Nile Retail. I can help you check an order or book an appointment. How can I help you today?',
  fields: FIELDS.slice(0, 4),
}
