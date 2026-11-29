// =============================================================
// useTaskCreatedToast – Figma "Task created (success)" toast, shared by the
// Tasks page and Contacts:
//   "Task created · Assigned to Daniel Brooks · Due Nov 22, 10:00 AM  [View task]"
//   const showCreated = useTaskCreatedToast(agents, text)
//   showCreated(task, () => openTask(task.id))
// =============================================================
import { useTranslation } from 'react-i18next'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import { findById } from '@/features/contacts/contacts.utils'

export function useTaskCreatedToast(agents, text) {
  const { t } = useTranslation()
  const toast = useToast()
  const { time } = useFormat()

  return (task, onView) => {
    const due = `${text.day(task.dueAt)}, ${time(task.dueAt)}`
    const agent = findById(agents, task.agentId)
    toast(t('tasks.create.toastTitle'), {
      tone: 'dark',
      description: agent ? t('tasks.create.toastAssigned', { agent: agent.name, due }) : t('tasks.create.toastDue', { due }),
      action: { label: t('tasks.actions.view'), onClick: onView },
    })
  }
}
