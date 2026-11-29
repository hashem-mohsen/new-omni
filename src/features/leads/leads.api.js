// =============================================================
// Lead Sources API – MOCK for now (no endpoints yet)
// -------------------------------------------------------------
//   getLeadSources({ days }) → { summary, sources, ads }
// The period isn't applied to the mock yet (same numbers for 7 / 30 / 90
// days); swap the body for api.get('/api/…', { days }) when it's ready.
// =============================================================
import { ADS, SOURCES, SUMMARY } from './leads.mock'

export async function getLeadSources() {
  return new Promise((resolve) => setTimeout(() => resolve({ summary: SUMMARY, sources: SOURCES, ads: ADS }), 250))
}
