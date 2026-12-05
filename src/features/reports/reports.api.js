// =============================================================
// Reports API – MOCK for now (no reports endpoints yet)
// -------------------------------------------------------------
// Same idea as calls.api.js: the signatures the page needs, resolving with
// mock data. Swap the bodies for api.get / api.post later.
//   getReport({ start, end, empty? }) → { hasActivity, kpis, volume, agents }
//     volume: one row per day ({ date, received, sent }) – rows of 7 days
//     ({ date, end, … }) when the range is longer than 31 days (decision 07)
//     The other figures are the 30-day mock scaled to the range length.
//   exportReport({ start, end, sections }) → { files } (prepared after a moment)
// =============================================================
import { addDays, daysBetween } from '@/shared/utils/date'
import { AGENTS, BASE_KPIS, dailyVolume } from './reports.mock'

const respond = (value, delay = 200) => new Promise((resolve) => setTimeout(() => resolve(value), delay))

const MAX_DAILY = 31

function volumeRows(start, end) {
  const count = daysBetween(start, end) + 1
  const days = Array.from({ length: count }, (_, i) => {
    const date = addDays(start, i)
    return { date, ...dailyVolume(date) }
  })
  if (count <= MAX_DAILY) return days
  const weeks = []
  for (let i = 0; i < days.length; i += 7) {
    const chunk = days.slice(i, i + 7)
    weeks.push({
      date: chunk[0].date,
      end: chunk.at(-1).date,
      received: chunk.reduce((sum, row) => sum + row.received, 0),
      sent: chunk.reduce((sum, row) => sum + row.sent, 0),
    })
  }
  return weeks
}

export async function getReport({ start, end, empty = false }) {
  if (empty) return respond({ hasActivity: false, kpis: null, volume: [], agents: [] })
  const ratio = (daysBetween(start, end) + 1) / 30
  const scale = (value) => Math.max(0, Math.round(value * ratio))
  const volume = volumeRows(start, end)

  return respond({
    hasActivity: true,
    kpis: {
      activeConversations: { value: scale(BASE_KPIS.activeConversations.value), delta: BASE_KPIS.activeConversations.delta },
      completedTasks: { value: scale(BASE_KPIS.completedTasks.value), dueToday: BASE_KPIS.completedTasks.dueToday },
      whatsappAccounts: BASE_KPIS.whatsappAccounts,
      messages: { value: volume.reduce((sum, row) => sum + row.received + row.sent, 0), delta: BASE_KPIS.messages.delta },
    },
    volume,
    agents: AGENTS.map((agent) => ({ ...agent, assigned: scale(agent.assigned), completed: scale(agent.completed) })),
  })
}

export async function exportReport({ sections }) {
  return respond({ files: sections.length }, 1500)
}
