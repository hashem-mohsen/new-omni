// =============================================================
// Dashboard API – the Home overview
// -------------------------------------------------------------
//   getOverview({ days }) → { kpis, channels, automation, activity, team }
//   days: the selected range's length – the API counts back from today (GAP-DB07)
// Not shown (no place in Figma – GAP-DB03): kpis.messagesSent, activity
// (incoming / outgoing / response rate), automationPerf.failing.
// =============================================================
import { api } from '@/shared/api/apiClient'

// Channel strip: the letter + tile colour of each platform (Figma)
const CHANNEL_LOOK = {
  whatsapp: { letter: 'W', tone: 'green' },
  telegram: { letter: 'T', tone: 'blue' },
  instagram: { letter: 'I', tone: 'pink' },
  messenger: { letter: 'M', tone: 'indigo' },
}

// Change vs the previous period in % – none when there was nothing before (GAP-DB01)
const change = (value, prev) => (prev > 0 ? ((value - prev) / prev) * 100 : null)

export async function getOverview({ days }, { signal } = {}) {
  const { data } = await api.get('/api/dashboard/overview', { days }, { signal })
  const { kpis = {}, automationPerf = {} } = data
  const conversations = kpis.conversations ?? {}
  const sales = kpis.sales ?? {}
  const automations = kpis.automations ?? {}
  const team = kpis.team ?? {}
  const ok = automationPerf.ok ?? 0
  const fail = automationPerf.fail ?? 0

  return {
    // `total` → "of {{total}}" instead of a change / sparkline (GAP-DB02)
    kpis: [
      { id: 'totalConversations', icon: 'message-square', value: conversations.value ?? 0, delta: change(conversations.value, conversations.prev), trend: conversations.series },
      { id: 'activeAutomations', icon: 'zap', value: automations.value ?? 0, total: automations.total ?? 0 },
      { id: 'activeTeamMembers', icon: 'users', value: team.value ?? 0, total: team.total ?? 0 },
      {
        id: 'totalSales',
        icon: 'bar-chart',
        value: sales.value ?? 0,
        delta: change(sales.value, sales.prev),
        trend: sales.series,
        format: 'currency',
        currency: sales.currency,
      },
    ],
    channels: (data.channels ?? []).map((channel) => ({
      id: channel.id,
      ...(CHANNEL_LOOK[channel.id] ?? { letter: channel.id.charAt(0).toUpperCase(), tone: 'indigo' }),
      conversations: channel.conversations ?? 0,
      connected: channel.accounts > 0 && Boolean(channel.online),
    })),
    // One point per day of the last 7 (GAP-DB04)
    automation: {
      summary: {
        activeWorkflows: automations.value ?? 0,
        successful: ok,
        failed: fail,
        successRate: ok + fail > 0 ? (ok / (ok + fail)) * 100 : 0,
      },
      daily: (automationPerf.last7 ?? []).map((day) => ({ date: day.d, successful: day.ok ?? 0, failed: day.fail ?? 0 })),
    },
    // chat (a conversation's last message) · resolved · reopened (GAP-DB05)
    activity: (data.recent ?? []).map((item, index) => ({
      id: `${item.kind}-${item.chat_id}-${index}`,
      kind: item.kind,
      chatId: item.chat_id ?? null,
      platform: item.channel ?? null,
      name: item.name ?? '',
      text: item.text ?? '',
      at: item.at,
    })),
    team: (data.team ?? []).map((member) => ({
      id: member.uid,
      name: member.name,
      conversations: member.conversations ?? 0,
      sales: member.sales ?? 0,
      // Target achievement in % – a ratio (like `share`) is turned into %; null = no target (GAP-DB06)
      achievement: member.achievement == null ? null : member.achievement <= 1 ? member.achievement * 100 : member.achievement,
    })),
    currency: sales.currency,
  }
}
