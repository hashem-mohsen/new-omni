// =============================================================
// <DeleteRoleDialog /> – Figma "Settings — Roles · Delete role (reassign members)"
//   "Delete "Marketing"?" · "4 members have this role. Choose the role they'll move to…"
//   Move members to (another role, not the Owner) · amber notice · Cancel · Delete role
// A role without members gets a plain confirm instead (S-14).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import Notice from '@/shared/components/Notice/Notice'
import Select from '@/shared/components/Select/Select'
import FormField from '@/shared/components/FormField/FormField'
import { deleteRole } from '../settings.api'

function DeleteRoleDialog({ role, roles, onDeleted, onClose }) {
  const { t } = useTranslation()
  const targets = roles.filter((item) => item.id !== role.id && !item.locked)
  const [moveTo, setMoveTo] = useState(targets.find((item) => item.id === 'sales')?.id ?? targets[0]?.id)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteRole(role.id, role.members ? moveTo : null)
      onDeleted(role)
    } finally {
      setBusy(false)
    }
  }

  if (!role.members) {
    return (
      <ConfirmDialog
        title={t('settings.roles.deleteTitle', { name: role.name })}
        description={t('settings.roles.deleteEmpty')}
        confirmLabel={t('settings.roles.delete')}
        loading={busy}
        onConfirm={remove}
        onClose={onClose}
      />
    )
  }

  return (
    <Modal
      variant="plain"
      className="omni-settings-dialog omni-settings-dialog--delete"
      title={t('settings.roles.deleteTitle', { name: role.name })}
      subtitle={t('settings.roles.deleteText', { count: role.members })}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('settings.roles.delete')}
          </Button>
        </>
      }
    >
      <FormField label={t('settings.roles.moveTo')}>
        {(id) => <Select id={id} label={t('settings.roles.moveTo')} value={moveTo} options={targets.map((item) => ({ value: item.id, label: item.name }))} onChange={setMoveTo} />}
      </FormField>
      <Notice tone="warning" className="omni-settings__alert">
        {t('settings.roles.deleteNotice')}
      </Notice>
    </Modal>
  )
}

export default DeleteRoleDialog
