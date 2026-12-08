// =============================================================
// "Delete <account> permanently" (Figma) – opened from an account's ⋯ → Delete
//   WhatsApp · 201286785201
//   ⚠ This can't be undone. … removed from <agents>. Its 31 conversations…
//   Just want to stop using it for now?          [Pause instead]
//     (hidden when the account is already paused – Figma)
//   Type "<account>" to confirm  [________]     [Cancel] [🗑 Delete account]
// "Delete account" stays disabled until the typed name matches exactly
// (and while account/impact says it can't be deleted – GAP-C34).
// `onDelete(confirm)` returns a promise; when it rejects, the API message
// shows in a notice above the buttons and the dialog stays open.
// =============================================================
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { useApiData } from '@/shared/hooks/useApiData'
import { getAccountImpact } from '../agents.api'
import { apiErrorText } from '../agents.utils'

function DeleteAccountModal({ account, onClose, onDelete, onPauseInstead }) {
  const { t } = useTranslation()
  const { data: impact, error: impactError } = useApiData(getAccountImpact, { key: account.id })
  const [typed, setTyped] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState(null)

  const blocked = impact ? !impact.canDelete : false
  const canDelete = typed.trim() === account.name && !blocked && !submitting

  const remove = async () => {
    if (!canDelete) return
    setSubmitting(true)
    setServerError(null)
    try {
      // On success the page closes this modal
      await onDelete(typed.trim())
    } catch (error) {
      setServerError(error)
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title={t('agents.delete.title', { name: account.name })}
      subtitle={t('agents.delete.subtitle', { platform: t(`agents.platforms.${account.platform}`), address: account.address })}
      onClose={onClose}
      onSubmit={remove}
      footer={
        <>
          <Button onClick={onClose}>{t('agents.delete.cancel')}</Button>
          <Button type="submit" variant="destructive" icon="trash" disabled={!canDelete} loading={submitting}>
            {t('agents.delete.confirm')}
          </Button>
        </>
      }
    >
      <Notice tone="danger">
        {impact ? (
          <Trans
            i18nKey={impact.agents.length ? 'agents.delete.warning' : 'agents.delete.warningNoAgents'}
            values={{ names: impact.agents.join(', ') }}
            count={impact.chats}
            components={{ b: <strong /> }}
          />
        ) : impactError ? (
          apiErrorText(impactError, t)
        ) : (
          t('agents.pause.loading')
        )}
      </Notice>

      {!account.paused && (
        <Notice
          tone="neutral"
          title={t('agents.delete.pauseTitle')}
          action={<Button onClick={onPauseInstead}>{t('agents.delete.pauseInstead')}</Button>}
        >
          {t('agents.delete.pauseText')}
        </Notice>
      )}

      <FormField label={t('agents.delete.confirmLabel', { name: account.name })}>
        {(id) => <TextInput id={id} value={typed} autoComplete="off" onChange={(event) => setTyped(event.target.value)} />}
      </FormField>

      {blocked && <Notice tone="warning">{t('agents.delete.cannotDelete')}</Notice>}
      {serverError && <Notice tone="danger">{apiErrorText(serverError, t)}</Notice>}
    </Modal>
  )
}

export default DeleteAccountModal
