// =============================================================
// Message templates – MOCK data (until the templates API exists)
// -------------------------------------------------------------
// 24 templates as in Figma "Message templates — Default":
//   All 24 · Approved 18 · Pending 4 · Rejected 2
//   Marketing 11 · Utility 10 · Authentication 3
// A template:
//   { id, name, category, language, accountId, status,
//     header: { type: 'none'|'text'|'image'|'document', text, file },
//     body ("Hi {{1}}…"), samples { 1: 'Lena', … }, footer, button,
//     updatedAt, submittedAt, submittedBy, usedIn { campaigns, flows },
//     rejection { at, reason } }
// WhatsApp accounts come from contacts.mock (CHANNEL_ACCOUNTS).
// =============================================================

// Business shown at the top of the WhatsApp preview
export const BUSINESS = { name: 'Nile Retail', initial: 'N' }

const today = (hours = 10, minutes = 0) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}
const on = (month, day) => new Date(2026, month - 1, day, 11, 20).toISOString()

const template = (id, name, category, language, status, updatedAt, body, samples, extra = {}) => ({
  id,
  name,
  category,
  language,
  accountId: 'wa-support',
  status,
  header: { type: 'none', text: '', file: '' },
  body,
  samples,
  footer: '',
  button: 'none',
  updatedAt,
  submittedAt: updatedAt,
  submittedBy: 'Sara Hassan',
  usedIn: { campaigns: 0, flows: 0 },
  rejection: null,
  ...extra,
})

export const TEMPLATES = [
  template('tpl-01', 'order_follow_up', 'utility', 'en', 'approved', on(11, 16), 'Hi {{1}}, your order {{2}} is on its way.', { 1: 'Lena', 2: 'NR-49291' }, {
    usedIn: { campaigns: 2, flows: 1 },
  }),
  template('tpl-02', 'ramadan_offer', 'marketing', 'ar', 'approved', on(11, 12), 'رمضان كريم {{1}}! استمتع بخصم {{2}} هذا الأسبوع.', { 1: 'لينا', 2: '20%' }, {
    usedIn: { campaigns: 3, flows: 0 },
  }),
  template('tpl-03', 'appointment_reminder', 'utility', 'en', 'approved', on(11, 10), 'Reminder: your appointment is on {{1}} at {{2}}.', { 1: 'Nov 22', 2: '10:30' }, {
    footer: 'Nile Retail',
    usedIn: { campaigns: 0, flows: 2 },
  }),
  template('tpl-04', 'white_friday_launch', 'marketing', 'en', 'pending', today(9, 12), 'White Friday starts now, {{1}}. Shop the deals.', { 1: 'Lena' }, {
    button: 'website',
  }),
  template('tpl-05', 'login_code', 'authentication', 'en', 'approved', on(10, 30), '{{1}} is your verification code.', { 1: '482913' }, {
    usedIn: { campaigns: 0, flows: 1 },
  }),
  template('tpl-06', 'winback_offer', 'marketing', 'ar', 'rejected', on(10, 22), 'We miss you, {{1}}! Here is {{2}}', { 1: 'Lena', 2: '20% off' }, {
    rejection: {
      at: on(10, 22),
      reason: 'Variables can’t be placed at the very start or end of the message. Move {{2}} so the message ends with regular text, then resubmit.',
    },
  }),
  template('tpl-07', 'payment_received', 'utility', 'en', 'approved', on(10, 18), 'Thanks {{1}}, we received your payment of {{2}}.', { 1: 'Omar', 2: 'EGP 1,250' }),
  template('tpl-08', 'delivery_update', 'utility', 'ar', 'approved', on(10, 15), 'مرحبًا {{1}}، طلبك {{2}} سيصل اليوم.', { 1: 'أميرة', 2: 'NR-48820' }, {
    usedIn: { campaigns: 0, flows: 1 },
  }),
  template('tpl-09', 'back_in_stock', 'marketing', 'en', 'approved', on(10, 11), 'Good news {{1}}! {{2}} is back in stock.', { 1: 'Karim', 2: 'Linen shirt' }, {
    button: 'website',
    usedIn: { campaigns: 1, flows: 0 },
  }),
  template('tpl-10', 'cart_reminder', 'marketing', 'en', 'approved', on(10, 8), 'You left {{1}} items in your cart, {{2}}. Complete your order today.', { 1: '3', 2: 'Huda' }, {
    usedIn: { campaigns: 2, flows: 0 },
  }),
  template('tpl-11', 'password_reset', 'authentication', 'en', 'approved', on(10, 4), 'Use {{1}} to reset your password. It expires in 10 minutes.', { 1: '771204' }),
  template('tpl-12', 'eid_greetings', 'marketing', 'ar', 'approved', on(9, 28), 'عيد مبارك {{1}}! هديتك كود خصم {{2}} في انتظارك.', { 1: 'عمر', 2: 'EID25' }, {
    usedIn: { campaigns: 1, flows: 0 },
  }),
  template('tpl-13', 'feedback_request', 'utility', 'en', 'approved', on(9, 24), 'Hi {{1}}, how was your order {{2}}? Reply with a rating from 1 to 5.', { 1: 'Olivia', 2: 'NR-47102' }),
  template('tpl-14', 'shipping_delay', 'utility', 'en', 'approved', on(9, 20), 'Sorry {{1}}, order {{2}} is delayed. New delivery date: {{3}}.', { 1: 'Omar', 2: 'NR-46990', 3: 'Sep 24' }),
  template('tpl-15', 'vip_early_access', 'marketing', 'en', 'approved', on(9, 15), '{{1}}, as a VIP you get early access to our new collection.', { 1: 'Lena' }, {
    button: 'website',
  }),
  template('tpl-16', 'order_confirmation', 'utility', 'ar', 'approved', on(9, 10), 'شكرًا {{1}}! تم تأكيد طلبك رقم {{2}}.', { 1: 'كريم', 2: 'NR-46512' }, {
    usedIn: { campaigns: 0, flows: 3 },
  }),
  template('tpl-17', 'new_collection', 'marketing', 'ar', 'approved', on(9, 5), 'وصلت تشكيلة الخريف الجديدة يا {{1}}. تسوّق الآن.', { 1: 'هدى' }),
  template('tpl-18', 'refund_processed', 'utility', 'en', 'approved', on(8, 30), 'Your refund of {{1}} for order {{2}} has been processed.', { 1: 'EGP 640', 2: 'NR-45210' }),
  template('tpl-19', 'two_factor_code', 'authentication', 'ar', 'approved', on(8, 25), 'رمز التحقق الخاص بك هو {{1}}.', { 1: '390551' }),
  template('tpl-20', 'loyalty_points', 'marketing', 'en', 'approved', on(8, 20), 'You have {{1}} loyalty points, {{2}}. Redeem them before they expire.', { 1: '1,200', 2: 'Huda' }),
  template('tpl-21', 'booking_confirmed', 'utility', 'en', 'pending', today(8, 40), 'Your booking for {{1}} on {{2}} is confirmed.', { 1: 'Fitting session', 2: 'Dec 2' }),
  template('tpl-22', 'flash_sale_weekend', 'marketing', 'en', 'pending', on(11, 28), 'Flash sale this weekend only, {{1}}. Up to {{2}} off everything.', { 1: 'Karim', 2: '40%' }),
  template('tpl-23', 'invoice_ready', 'utility', 'ar', 'pending', on(11, 27), 'فاتورتك رقم {{1}} جاهزة للتحميل.', { 1: 'INV-2291' }),
  template('tpl-24', 'summer_clearance', 'marketing', 'en', 'rejected', on(8, 12), '{{1}} Summer clearance is here!', { 1: 'Lena,' }, {
    rejection: {
      at: on(8, 14),
      reason: 'Variables can’t be placed at the very start or end of the message. Add regular text before {{1}}, then resubmit.',
    },
  }),
]

