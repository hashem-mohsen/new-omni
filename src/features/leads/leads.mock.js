// =============================================================
// Lead Sources – mock data (Figma "Lead Sources") until the API is ready
// -------------------------------------------------------------
//   SUMMARY  workspace totals for the period (KPI cards)
//   SOURCES  leads per platform: customers, change %, share %, advertisement count
//   ADS      tracked advertisements (one page of the 793)
// Ad names / campaign names are workspace data – not translated.
// =============================================================
export const PLATFORMS = ['instagram', 'facebook', 'tiktok', 'whatsapp', 'other']

export const SUMMARY = {
  leads: 7848,
  leadsDelta: 12.8,
  previousLeads: 6957,
  ads: 793,
  adsDelta: 36,
  activeAds: 642,
  pausedAds: 151,
  platforms: 5,
}

export const SOURCES = [
  { platform: 'instagram', customers: 3286, delta: 18.2, share: 42, ads: 312 },
  { platform: 'facebook', customers: 2145, delta: 8.6, share: 27, ads: 201 },
  { platform: 'tiktok', customers: 1394, delta: 12.4, share: 18, ads: 148 },
  { platform: 'whatsapp', customers: 621, delta: 4.1, share: 8, ads: 83 },
  { platform: 'other', customers: 402, delta: -2.3, share: 5, ads: 49 },
]

const at = (daysAgo, hours, minutes) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

export const ADS = [
  { id: 'IG-1202532', name: 'Ramadan Essentials', campaign: 'Ramadan 2026 · KSA', platform: 'instagram', customers: 1438, share: 18.4, lastCustomerAt: at(0, 14, 32), status: 'active' },
  { id: 'FB-8130236', name: 'Winter Collection', campaign: 'Seasonal Retargeting', platform: 'facebook', customers: 1076, share: 13.8, lastCustomerAt: at(0, 13, 18), status: 'active' },
  { id: 'TT-7098329', name: 'Everyday Looks', campaign: 'Creator Partnership · Wave 2', platform: 'tiktok', customers: 892, share: 11.4, lastCustomerAt: at(0, 12, 47), status: 'active' },
  { id: 'IG-0589107', name: 'New Arrivals — Carousel', campaign: 'Always-on Acquisition', platform: 'instagram', customers: 764, share: 9.8, lastCustomerAt: at(0, 11, 6), status: 'active' },
  { id: 'WA-4421901', name: 'WhatsApp Product Catalog', campaign: 'Direct Commerce · KSA', platform: 'whatsapp', customers: 621, share: 8, lastCustomerAt: at(0, 9, 41), status: 'active' },
  { id: 'FB-3291095', name: 'Members Save 20%', campaign: 'Loyalty Acquisition', platform: 'facebook', customers: 518, share: 6.6, lastCustomerAt: at(1, 22, 15), status: 'paused' },
  { id: 'TT-5521873', name: 'Back to School Bundle', campaign: 'Seasonal Offers', platform: 'tiktok', customers: 402, share: 5.1, lastCustomerAt: at(1, 18, 20), status: 'paused' },
  { id: 'OT-1100245', name: 'Referral Rewards', campaign: 'Partner Websites', platform: 'other', customers: 137, share: 1.7, lastCustomerAt: at(2, 10, 5), status: 'active' },
]
