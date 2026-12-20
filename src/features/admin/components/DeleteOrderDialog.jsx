// =============================================================
// <DeleteOrderDialog order={…} onDeleted={…} onClose={…} /> (Figma "Orders — Delete order")
//   🗑 (red circle)  Delete order ORD-21?                               ✕
//                    The record will be removed from Orders. The company's plan won't change.
//                                                  [Cancel] [Delete order]
// Same look as the plan / company delete dialogs; a failed delete shows the
// backend message inside the dialog (GAP-O13).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Modal from '@/shared/components/Modal/Modal'
import { FieldError } from '@/shared/components/FormField/FormField'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { deleteOrder } from '../admin.api'

function DeleteOrderDialog({ order, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteOrder({ id: order.id })
      onDeleted(order)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.orders.delete.title', { code: order.code })}
      subtitle={t('admin.orders.delete.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.orders.actions.delete')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export default DeleteOrderDialog
