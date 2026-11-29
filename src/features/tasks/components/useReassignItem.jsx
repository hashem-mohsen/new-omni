// =============================================================
// useReassignItem – the "Reassign ›" menu entry, shared by the table's row
// menu and the drawer's ⋮ menu (Figma "Row actions + Reassign"):
// agents with their open tasks, ✓ on the current one.
//   const reassignItem = useReassignItem(store, onReassign)
//   items={[…, reassignItem(task, { divider: true }), …]}
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'

export function useReassignItem({ agents, counts }, onReassign) {
  const { t } = useTranslation()

  return (task, extra = {}) => ({
    id: 'reassign',
    label: t('tasks.actions.reassign'),
    ...extra,
    children: agents.map((agent) => ({
      id: agent.id,
      label: agent.name,
      leading: <Avatar name={agent.name} size={22} />,
      meta: t('tasks.openCount', { count: counts.agents[agent.id] ?? 0 }),
      checked: task.agentId === agent.id,
      onSelect: () => onReassign(task, agent.id),
    })),
  })
}
