// =============================================================
// Reports – pure helpers (no React)
//   EXPORT_SECTIONS        what "Export report" can include (+ default picks)
//   STATUS_TONES           agent status → <Pill> tone
//   buildCsvFiles(…)       [{ name, content }] – one CSV per picked section
//                          (decision 19: separate files, no zip)
// =============================================================
import { toCsv } from '@/features/calls/calls.utils'
import { getStatus } from '@/features/campaigns/campaigns.utils'

export const EXPORT_SECTIONS = [
  { id: 'conversations', checked: true },
  { id: 'volume', checked: true },
  { id: 'agents', checked: true },
  { id: 'campaigns', checked: false },
]

export const STATUS_TONES = { online: 'green', capacity: 'amber', away: 'neutral' }

// Conversations per day: active ≈ a share of the received messages (mock)
const conversationsOf = (row) => ({ active: Math.round(row.received / 4), completed: Math.round(row.received / 5) })

export function buildCsvFiles({ sections, report, campaigns, range, t }) {
  const suffix = `${range.start}_${range.end}`
  const header = (keys) => keys.map((key) => t(`reports.csv.${key}`))
  const files = {
    conversations: () => [
      header(['date', 'active', 'completed']),
      ...report.volume.map((row) => [row.date, conversationsOf(row).active, conversationsOf(row).completed]),
    ],
    volume: () => [header(['date', 'received', 'sent']), ...report.volume.map((row) => [row.date, row.received, row.sent])],
    agents: () => [
      header(['agent', 'role', 'assigned', 'open', 'completed', 'status']),
      ...report.agents.map((agent) => [agent.name, t(`reports.roles.${agent.role}`), agent.assigned, agent.open, agent.completed, t(`reports.agentStatus.${agent.status}`)]),
    ],
    campaigns: () => [
      header(['campaign', 'accounts', 'agents', 'status']),
      ...campaigns.map((campaign) => [campaign.name, campaign.accountIds.length, campaign.agentIds.length, t(`campaigns.status.${getStatus(campaign)}`)]),
    ],
  }
  return sections.map((id) => ({ name: `${t(`reports.export.files.${id}`)}_${suffix}.csv`, content: toCsv(files[id]()) }))
}
