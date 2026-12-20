// =============================================================
// <DeletePlanDialog plan={…} onDeleted={…} onClose={…} /> (Figma "Plans — Delete plan")
//   🗑 (red circle)  Delete the Premium plan?                           ✕
//                    It will be removed from your website and can't be restored.
//                                                   [Cancel] [Delete plan]
// Plain <Modal /> (sm), same look as the company delete dialog.
// A failed delete shows the backend message inside the dialog (GAP-P10).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Modal from '@/shared/components/Modal/Modal'
import { FieldError } from '@/shared/components/FormField/FormField'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { deletePlan } from '../admin.api'

function DeletePlanDialog({ plan, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deletePlan({ id: plan.id })
      onDeleted(plan)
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
      title={t('admin.plans.delete.title', { name: plan.title })}
      subtitle={t('admin.plans.delete.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.plans.delete.confirm')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export default DeletePlanDialog
