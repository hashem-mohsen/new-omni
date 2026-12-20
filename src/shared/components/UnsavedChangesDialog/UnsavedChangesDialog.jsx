// =============================================================
// <UnsavedChangesDialog /> – "Discard your changes?" (Figma "Edit plan — Discard changes")
//   <UnsavedChangesDialog
//     description="Changes to Premium haven't been saved."
//     onStay={guard.stay}       Keep editing / ✕ / Esc / backdrop
//     onDiscard={guard.leave}   Discard (solid red)
//   />
// Plain <Modal /> (sm): amber "!" circle, title, text, ✕.
// Pair it with useUnsavedChanges (shared/hooks).
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Modal from '@/shared/components/Modal/Modal'
import './UnsavedChangesDialog.scss'

function UnsavedChangesDialog({ title, description, stayLabel, discardLabel, onStay, onDiscard }) {
  const { t } = useTranslation()

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="exclamation"
      title={title ?? t('common.unsaved.title')}
      subtitle={description ?? t('common.unsaved.text')}
      onClose={onStay}
      className="omni-unsaved"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onStay}>{stayLabel ?? t('common.unsaved.stay')}</Button>
          <Button variant="destructive" onClick={onDiscard}>
            {discardLabel ?? t('common.unsaved.discard')}
          </Button>
        </>
      }
    />
  )
}

export default UnsavedChangesDialog
