// =============================================================
// WhatsApp forms – MOCK data (until the forms API exists)
// -------------------------------------------------------------
// 8 forms as in Figma "WhatsApp forms — Default": All 8 · Synced 6 · Not synced 2
// A form:
//   { id, name, accountId, status: 'synced' | 'notSynced', fields,
//     submitLabel, updatedAt }
// A field:
//   { id, type, label, placeholder, required, options }
//   type: short | long | phone | email | dropdown | choice | date
// Submissions are generated per synced form (decision W-14: real counts from
// the mock, so they differ from Figma's 1,284):
//   { id, formId, contact, phone, accountId, values { fieldId: value }, at }
// =============================================================

const today = (hours = 10, minutes = 0) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}
const daysAgo = (days, hours = 11, minutes = 20) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}
const on = (month, day) => new Date(2026, month - 1, day, 11, 20).toISOString()

let fieldNo = 0
const field = (type, label, extra = {}) => ({
  id: `fld-${++fieldNo}`,
  type,
  label,
  placeholder: '',
  required: true,
  options: [],
  ...extra,
})

const CITIES = ['Cairo', 'Alexandria', 'Giza', 'Dubai', 'Riyadh']

export const FORMS = [
  {
    id: 'form-01',
    name: 'Delivery address',
    accountId: 'wa-support',
    status: 'synced',
    submitLabel: 'Send details',
    updatedAt: on(11, 16),
    fields: [
      field('short', 'Full name', { placeholder: 'Your name' }),
      field('phone', 'Phone number', { placeholder: '+20' }),
      field('long', 'Delivery address', { placeholder: 'Street, building, floor' }),
      field('dropdown', 'City', { placeholder: 'Choose a city', required: false, options: CITIES }),
    ],
  },
  {
    id: 'form-02',
    name: 'Appointment request',
    accountId: 'wa-support',
    status: 'synced',
    submitLabel: 'Book',
    updatedAt: on(11, 12),
    fields: [
      field('dropdown', 'Service', { placeholder: 'Choose a service', options: ['Fitting', 'Alterations', 'Personal shopping'] }),
      field('date', 'Date'),
      field('dropdown', 'Time', { placeholder: 'Choose a time', options: ['10:00', '12:00', '14:00', '16:00'] }),
      field('short', 'Name', { placeholder: 'Your name' }),
      field('phone', 'Phone', { placeholder: '+20' }),
    ],
  },
  {
    id: 'form-03',
    name: 'Quote request',
    accountId: 'wa-sales',
    status: 'synced',
    submitLabel: 'Request quote',
    updatedAt: on(11, 9),
    fields: [
      field('short', 'Company', { placeholder: 'Company name' }),
      field('short', 'Seats', { placeholder: 'e.g. 25' }),
      field('dropdown', 'Budget', { placeholder: 'Choose a range', options: ['< $1k', '$1k – $5k', '> $5k'] }),
      field('short', 'Contact name', { placeholder: 'Your name' }),
      field('email', 'Work email', { placeholder: 'name@company.com' }),
      field('long', 'Notes', { required: false, placeholder: 'Anything we should know' }),
    ],
  },
  {
    id: 'form-04',
    name: 'Feedback survey',
    accountId: 'wa-support',
    status: 'synced',
    submitLabel: 'Send feedback',
    updatedAt: on(11, 3),
    fields: [
      field('choice', 'Rating', { options: ['Excellent', 'Good', 'Poor'] }),
      field('long', 'Comment', { required: false, placeholder: 'Tell us more' }),
      field('choice', 'Contact consent', { options: ['Yes, contact me', 'No, thanks'] }),
    ],
  },
  {
    id: 'form-05',
    name: 'Warranty registration',
    accountId: 'wa-support',
    status: 'notSynced',
    submitLabel: 'Register',
    updatedAt: today(9, 5),
    fields: [
      field('dropdown', 'Product', { placeholder: 'Choose a product', options: ['Smart watch', 'Headphones', 'Speaker'] }),
      field('short', 'Serial number', { placeholder: 'SN-…' }),
      field('date', 'Purchase date'),
      field('short', 'Store', { placeholder: 'Where did you buy it?' }),
      field('short', 'Full name', { placeholder: 'Your name' }),
      field('phone', 'Phone number', { placeholder: '+20' }),
      field('email', 'Email', { required: false, placeholder: 'name@example.com' }),
    ],
  },
  {
    id: 'form-06',
    name: 'Event sign-up',
    accountId: 'wa-sales',
    status: 'notSynced',
    submitLabel: 'Sign up',
    updatedAt: daysAgo(1),
    fields: [
      field('short', 'Name', { placeholder: 'Your name' }),
      field('phone', 'Phone', { placeholder: '+20' }),
      field('dropdown', 'City', { placeholder: 'Choose a city', options: CITIES }),
      field('choice', 'Ticket type', { options: ['General', 'VIP'] }),
    ],
  },
  {
    id: 'form-07',
    name: 'Product inquiry',
    accountId: 'wa-sales',
    status: 'synced',
    submitLabel: 'Send',
    updatedAt: on(10, 28),
    fields: [
      field('short', 'Name', { placeholder: 'Your name' }),
      field('short', 'Product', { placeholder: 'Product name or link' }),
      field('long', 'Question', { placeholder: 'What would you like to know?' }),
    ],
  },
  {
    id: 'form-08',
    name: 'Return request',
    accountId: 'wa-support',
    status: 'synced',
    submitLabel: 'Request return',
    updatedAt: on(10, 20),
    fields: [
      field('short', 'Order number', { placeholder: 'NR-…' }),
      field('dropdown', 'Reason', { placeholder: 'Choose a reason', options: ['Wrong size', 'Damaged', 'Changed my mind'] }),
      field('long', 'Details', { required: false, placeholder: 'Tell us what happened' }),
    ],
  },
]

// ---------- Submissions (generated) ----------
const PEOPLE = [
  { name: 'Lena Ortiz', phone: '+971 50 412 8890', address: 'Villa 12, Al Barsha 2', city: 'Dubai', accountId: 'wa-support' },
  { name: 'Amira Hassan', phone: '+20 112 016 2200', address: '14 El Nasr St, Floor 3, Apt 6', city: 'Cairo', accountId: 'wa-support' },
  { name: 'Karim Adel', phone: '+20 100 554 7712', address: '22 Fouad St, Smouha', city: 'Alexandria', accountId: 'wa-sales' },
  { name: 'Olivia Martin', phone: '+966 55 210 4471', address: 'Building 7, Olaya St', city: 'Riyadh', accountId: 'wa-support' },
  { name: 'Omar Nasser', phone: '+971 55 770 4421', address: 'Marina Gate 1, Apt 1904', city: 'Dubai', accountId: 'wa-sales' },
  { name: 'Huda Saleh', phone: '+966 50 771 0034', address: 'King Fahd Rd, Office 210', city: 'Riyadh', accountId: 'wa-support' },
  { name: 'Youssef Kamal', phone: '+20 122 908 1145', address: '9 Tahrir St, Dokki', city: 'Giza', accountId: 'wa-support' },
  { name: 'Mariam Fathy', phone: '+20 101 337 2290', address: '31 Abbas El Akkad, Nasr City', city: 'Cairo', accountId: 'wa-sales' },
]

// Times: the first few today, then this week, then older (Figma: Today, 14:02 …)
const TIMES = [today(14, 2), today(12, 47), today(11, 30), daysAgo(1, 18), daysAgo(1, 9), on(11, 16), daysAgo(2, 15), daysAgo(3, 10), daysAgo(4, 13), daysAgo(5, 17), daysAgo(6, 11)]
const timeAt = (index) => TIMES[index] ?? daysAgo(8 + index, 10 + (index % 8), (index * 7) % 60)

function valueFor(fieldItem, person, index) {
  const label = fieldItem.label.toLowerCase()
  switch (fieldItem.type) {
    case 'phone':
      return person.phone
    case 'email':
      return `${person.name.split(' ')[0].toLowerCase()}@example.com`
    case 'date':
      return daysAgo(index % 20).slice(0, 10)
    case 'dropdown':
    case 'choice':
      if (label === 'city') return person.city
      return fieldItem.options[index % fieldItem.options.length]
    case 'long':
      return label.includes('address') ? person.address : ['Please call before delivery.', 'Looks great, thanks!', 'Need it before the weekend.'][index % 3]
    default:
      if (label.includes('name') && !label.includes('company')) return person.name
      if (label === 'seats') return String(10 + ((index * 5) % 40))
      if (label === 'company') return ['Nile Foods', 'Delta Tech', 'Sahara Labs'][index % 3]
      if (label.includes('order')) return `NR-${48000 + index * 37}`
      if (label.includes('serial')) return `SN-${73000 + index}`
      return ['Linen shirt', 'Smart watch', 'Leather bag'][index % 3]
  }
}

const COUNTS = { 'form-01': 32, 'form-02': 18, 'form-03': 12, 'form-04': 9, 'form-07': 7, 'form-08': 5 }

export const SUBMISSIONS = FORMS.flatMap((form) =>
  Array.from({ length: COUNTS[form.id] ?? 0 }, (_, index) => {
    const person = PEOPLE[index % PEOPLE.length]
    return {
      id: `${form.id}-sub-${index + 1}`,
      formId: form.id,
      contact: person.name,
      phone: person.phone,
      accountId: person.accountId,
      values: Object.fromEntries(form.fields.map((item) => [item.id, valueFor(item, person, index)])),
      at: timeAt(index),
    }
  }),
)
