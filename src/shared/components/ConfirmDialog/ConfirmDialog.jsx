// =============================================================
// <ConfirmDialog /> – "Are you sure?" dialog for destructive actions
// -------------------------------------------------------------
//   <ConfirmDialog
//     title="Delete Miles Chen?"
//     description="This permanently removes the contact…"
//     confirmLabel="Delete contact"
//     onConfirm={remove}
//     onClose={close}
//   />
// Figma "Delete contact (confirm)": 420 wide, radius 16, padding 24 24 20,
// gap 14, red "!" circle (40px) above the title, no ✕,
// Cancel (secondary) + solid red confirm button on the end side.
// Optional (Figma "Edit approved template (warning)"):
//   tone="warning"    amber "!" circle + navy (primary) confirm button
//   secondaryAction={{ label: 'Duplicate instead', onClick }}  extra button
//                     between Cancel and the confirm button
// Built on <Modal /> (Esc / backdrop close, focus trap, focus starts on Cancel).
// =============================================================
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import './ConfirmDialog.scss'

function ConfirmDialog({ title, description, confirmLabel, cancelLabel, tone = 'danger', secondaryAction, loading = false, onConfirm, onClose }) {
  const { t } = useTranslation()

  return (
    <Modal
      size="sm"
      variant="plain"
      closable={false}
      icon="exclamation"
      title={title}
      onClose={onClose}
      className={`omni-confirm omni-confirm--${tone}`}
      footer={
        <>
          <Button onClick={onClose}>{cancelLabel ?? t('common.cancel')}</Button>
          {secondaryAction && (
            <Button disabled={loading} onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
          <Button variant={tone === 'warning' ? 'primary' : 'destructive'} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description && <p className="omni-confirm__text">{description}</p>}
    </Modal>
  )
}

export default ConfirmDialog
