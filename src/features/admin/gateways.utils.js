// =============================================================
// Payment gateways – the cards of Billing › Payment gateways
//   GATEWAYS  [{ id, initials, active, fields: [{ key, api, secret?, multiline? }] }]
//             labels: admin.gateways.fields.<key>, placeholders: …placeholders.<key>
//             `api` / `active` = the get_payment_gateway_admin keys (GAP-PG01)
//   toGatewayValues(settings)          API object → { [id]: { enabled, ...fields } }
//   toGatewayPayload(settings, values) the whole API object back with the edits;
//                                      each switch in the type it came in (GAP-PG02)
// =============================================================

export const GATEWAYS = [
  {
    id: 'stripe',
    initials: 'ST',
    active: 'stripe_active',
    fields: [
      { key: 'keyId', api: 'pay_stripe_id' },
      { key: 'secretKey', api: 'pay_stripe_key', secret: true },
    ],
  },
  {
    id: 'paypal',
    initials: 'PP',
    active: 'paypal_active',
    fields: [
      { key: 'clientId', api: 'pay_paypal_id' },
      { key: 'secretKey', api: 'pay_paypal_key', secret: true },
    ],
  },
  {
    id: 'razorpay',
    initials: 'RP',
    active: 'rz_active',
    fields: [
      { key: 'keyId', api: 'rz_id' },
      { key: 'secretKey', api: 'rz_key', secret: true },
    ],
  },
  {
    id: 'paystack',
    initials: 'PS',
    active: 'paystack_active',
    fields: [
      { key: 'publicKey', api: 'pay_paystack_id' },
      { key: 'secretKey', api: 'pay_paystack_key', secret: true },
    ],
  },
  {
    id: 'mercadopago',
    initials: 'MP',
    active: 'mercadopago_active',
    fields: [
      { key: 'publicKey', api: 'pay_mercadopago_public_key' },
      { key: 'accessToken', api: 'pay_mercadopago_access_token', secret: true },
    ],
  },
  {
    id: 'offline',
    initials: 'OF',
    active: 'offline_active',
    fields: [
      { key: 'title', api: 'pay_offline_id' },
      { key: 'instructions', api: 'pay_offline_key', multiline: true },
    ],
  },
]

const text = (value) => (value === null || value === undefined ? '' : String(value))
const isOn = (value) => String(value) === '1' || value === true

// 1 / 0 as a number or as a string – the type the API sent
const asFlag = (on, original) => (typeof original === 'string' ? (on ? '1' : '0') : on ? 1 : 0)

export function toGatewayValues(settings) {
  return Object.fromEntries(
    GATEWAYS.map((gateway) => [gateway.id, { enabled: isOn(settings[gateway.active]), ...Object.fromEntries(gateway.fields.map((field) => [field.key, text(settings[field.api])])) }]),
  )
}

export function toGatewayPayload(settings, values) {
  const next = { ...settings }
  for (const gateway of GATEWAYS) {
    const value = values[gateway.id]
    next[gateway.active] = asFlag(value.enabled, settings[gateway.active])
    for (const field of gateway.fields) {
      // Offline instructions keep their line breaks; the rest are trimmed
      next[field.api] = field.multiline ? value[field.key] : value[field.key].trim()
    }
  }
  return next
}
