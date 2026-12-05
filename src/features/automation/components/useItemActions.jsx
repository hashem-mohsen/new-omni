// =============================================================
// useItemActions – row actions shared by the Flows / Chatbots / Comment to DM lists
//   const actions = useItemActions('flows')
//   actions.rename(item) · actions.duplicate(item) · actions.setStatus(item, 'paused')
//   actions.remove(item)   → opens the delete confirmation
//   {actions.dialogs}      → render once in the page (rename + delete dialogs)
// Every action shows a toast (same as Calls). Texts: automation.<kind>.*
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useAutomation } from '../automationStore'
import { copyItem } from '../automation.utils'
import RenameDialog from './RenameDialog'

export function useItemActions(kind) {
  const { t } = useTranslation()
  const toast = useToast()
  const automation = useAutomation()
  const [renaming, setRenaming] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)

  const duplicate = async (item) => {
    await automation.saveItem(kind, copyItem(item, t('automation.copySuffix')))
    toast(t('automation.toast.duplicated', { name: item.name }))
  }

  const setStatus = async (item, status) => {
    await automation.saveItem(kind, { ...item, status })
    toast(t(`automation.toast.status.${status}`, { name: item.name }))
  }

  const saveName = async (name) => {
    await automation.saveItem(kind, { ...renaming, name })
    toast(t('automation.toast.renamed', { name }))
    setRenaming(null)
  }

  const confirmDelete = async () => {
    setRemoving(true)
    try {
      await automation.deleteItem(kind, deleting.id)
      toast(t('automation.toast.deleted', { name: deleting.name }))
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  const dialogs = (
    <>
      {renaming && <RenameDialog title={t(`automation.${kind}.renameTitle`)} name={renaming.name} onSave={saveName} onClose={() => setRenaming(null)} />}
      {deleting && (
        <ConfirmDialog
          title={t(`automation.${kind}.delete.title`, { name: deleting.name })}
          description={t(`automation.${kind}.delete.description`)}
          confirmLabel={t(`automation.${kind}.actions.delete`)}
          loading={removing}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )

  return { rename: setRenaming, remove: setDeleting, duplicate, setStatus, dialogs }
}
