// =============================================================
// Payment gateways – the cards of Billing › Payment gateways (UI only, no API yet)
//   GATEWAYS  [{ id, initials, fields: [{ key, secret?, multiline? }] }]
//             labels: admin.gateways.fields.<key>, placeholders: …placeholders.<key>
//   GATEWAY_VALUES  sample settings { [id]: { enabled, ...field values } }
// =============================================================

export const GATEWAYS = [
  { id: 'stripe', initials: 'ST', fields: [{ key: 'keyId' }, { key: 'secretKey', secret: true }] },
  { id: 'paypal', initials: 'PP', fields: [{ key: 'clientId' }, { key: 'secretKey', secret: true }] },
  { id: 'razorpay', initials: 'RP', fields: [{ key: 'keyId' }, { key: 'secretKey', secret: true }] },
  { id: 'paystack', initials: 'PS', fields: [{ key: 'publicKey' }, { key: 'secretKey', secret: true }] },
  { id: 'mercadopago', initials: 'MP', fields: [{ key: 'publicKey' }, { key: 'accessToken', secret: true }] },
  { id: 'offline', initials: 'OF', fields: [{ key: 'title' }, { key: 'instructions', multiline: true }] },
]

export const GATEWAY_VALUES = {
  stripe: { enabled: true, keyId: 'pk_live_51Hx...9Qa2', secretKey: 'sk_live_51Hx9Qa2Lm' },
  paypal: { enabled: false, clientId: '', secretKey: '' },
  razorpay: { enabled: true, keyId: 'rzp_live_K2m...7Tq', secretKey: 'rzp_secret_K2m7Tq' },
  paystack: { enabled: true, publicKey: 'pk_live_3f2...a91', secretKey: 'sk_live_3f2a91' },
  mercadopago: { enabled: true, publicKey: 'APP_USR-8c1...e4d', accessToken: 'APP_USR-8c1e4d-token' },
  offline: { enabled: true, title: 'Pay offline', instructions: 'Pay to account number xxxxxxxx and send a screenshot to billing@yourcompany.com.' },
}
