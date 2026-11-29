// =============================================================
// <SyncDialog /> – Figma "WhatsApp forms — Syncing with Meta"
//   WhatsApp mark · "Syncing with Meta" / "Warranty registration · Customer Support"
//   ✓ Checking fields · … Sending form to Meta · ○ Ready to send in conversations
//   navy progress bar · "This usually takes a few seconds. You can close this
//   window — syncing continues in the background."
// No ✕ (as in Figma); Esc / backdrop close it and the sync keeps going (W-08).
// =============================================================
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import Icon from '@/shared/components/Icon/Icon'

const STEPS = ['check', 'send', 'ready']
const PROGRESS = [22, 62, 92]

function SyncDialog({ sync, account, onClose }) {
  const { t } = useTranslation()

  return (
    <Modal
      size="sm"
      variant="plain"
      closable={false}
      icon="whatsapp-color"
      title={t('forms.sync.title')}
      subtitle={account ? `${sync.name} · ${account}` : sync.name}
      onClose={onClose}
      className="omni-sync-dialog"
    >
      <ol className="omni-sync-steps" aria-live="polite">
        {STEPS.map((step, index) => {
          const state = index < sync.step ? 'done' : index === sync.step ? 'active' : 'pending'
          return (
            <li key={step} className={`omni-sync-step is-${state}`}>
              <span className="omni-sync-step__mark" aria-hidden="true">
                {state === 'done' ? <Icon name="check" size={11} /> : state === 'active' ? '…' : null}
              </span>
              <span>
                {t(`forms.sync.steps.${step}`)}
                <span className="visually-hidden"> – {t(`forms.sync.state.${state}`)}</span>
              </span>
            </li>
          )
        })}
      </ol>
      <ProgressBar value={PROGRESS[sync.step]} className="omni-sync-dialog__bar" label={t('forms.sync.title')} />
      <p className="omni-sync-dialog__note">{t('forms.sync.note')}</p>
    </Modal>
  )
}

export default SyncDialog
