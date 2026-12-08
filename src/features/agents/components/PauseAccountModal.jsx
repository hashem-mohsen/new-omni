// =============================================================
// "Pause <account>?" (Figma) – opened from an account's ⋯ → Pause Channel
//   WhatsApp · 201286785201
//   WHAT HAPPENS   • <agents> stop seeing its conversations…  (from account/impact)
//                  • New messages still arrive… • History (31) kept • Resume any time
//   Reason * — saved in History   (2×2 radio cards)
//   Add a note (optional)                          [Cancel] [Pause channel]
// "Pause channel" stays disabled until a reason is picked.
// `onPause({ reason, note })` returns a promise; when it rejects, the API
// message shows in a notice above the buttons and the dialog stays open.
// =============================================================
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import FormField, { FieldLabel, TextArea } from '@/shared/components/FormField/FormField'
import { useApiData } from '@/shared/hooks/useApiData'
import { getAccountImpact } from '../agents.api'
import { PAUSE_REASONS } from '../agents.mock'
import { apiErrorText } from '../agents.utils'

function PauseAccountModal({ account, onClose, onPause }) {
  const { t } = useTranslation()
  const { data: impact, error: impactError } = useApiData(getAccountImpact, { key: account.id })
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState(null)

  const canPause = Boolean(reason) && !submitting

  const pause = async () => {
    if (!canPause) return
    setSubmitting(true)
    setServerError(null)
    try {
      // On success the page closes this modal
      await onPause({ reason, note })
    } catch (error) {
      setServerError(error)
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title={t('agents.pause.title', { name: account.name })}
      subtitle={t('agents.pause.subtitle', { platform: t(`agents.platforms.${account.platform}`), address: account.address })}
      onClose={onClose}
      onSubmit={pause}
      footer={
        <>
          <Button onClick={onClose}>{t('agents.pause.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={!canPause} loading={submitting}>
            {t('agents.pause.confirm')}
          </Button>
        </>
      }
    >
      <Notice tone="neutral" title={t('agents.pause.whatHappens')}>
        {impact ? (
          <ul className="omni-pause__list">
            {impact.agents.length > 0 && (
              <li>
                <Trans i18nKey="agents.pause.agentsLose" values={{ names: impact.agents.join(', ') }} components={{ b: <strong /> }} />
              </li>
            )}
            <li>{t('agents.pause.stillArrive')}</li>
            <li>{t('agents.pause.historyKept', { count: impact.chats })}</li>
            <li>{t('agents.pause.resumeAnyTime')}</li>
          </ul>
        ) : (
          impactError ? apiErrorText(impactError, t) : t('agents.pause.loading')
        )}
      </Notice>

      <fieldset className="omni-pause__reasons">
        <FieldLabel as="legend" required optional={t('agents.pause.reasonHint')}>
          {t('agents.pause.reason')}
        </FieldLabel>
        <div className="omni-pause__grid">
          {PAUSE_REASONS.map((value) => (
            <ChoiceCard
              key={value}
              type="radio"
              name="pause-reason"
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
              title={t(`agents.pause.reasons.${value}`)}
            />
          ))}
        </div>
      </fieldset>

      <FormField label={t('agents.pause.note')} optional={t('agents.pause.optional')}>
        {(id) => <TextArea id={id} rows={2} value={note} onChange={(event) => setNote(event.target.value)} />}
      </FormField>

      {serverError && <Notice tone="danger">{apiErrorText(serverError, t)}</Notice>}
    </Modal>
  )
}

export default PauseAccountModal
