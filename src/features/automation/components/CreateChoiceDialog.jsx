// =============================================================
// <CreateChoiceDialog /> – Figma "Create a flow / Create a chatbot (choose how)"
//   three cards (radio group): Start from scratch · Use a template · Create with AI
//   Cancel · Continue → onContinue('scratch' | 'template' | 'ai')
// Cards: 190 wide, radius 14, padding 16, gap 10; picked = 1.5px navy border
// on #F5F7FC; icon tile 36px radius 10 (decision GAP-30: local, not ChoiceCard).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'

const CHOICES = [
  { id: 'scratch', badge: '+', tone: 'neutral' },
  { id: 'template', badge: 'TPL', tone: 'neutral' },
  { id: 'ai', badge: 'AI', tone: 'amber' },
]

// kind: 'flows' | 'chatbots'
function CreateChoiceDialog({ kind, onContinue, onClose }) {
  const { t } = useTranslation()
  const [choice, setChoice] = useState(kind === 'flows' ? 'ai' : 'scratch')
  const name = `create-${kind}`

  return (
    <Modal
      variant="plain"
      title={t(`automation.create.${kind}.title`)}
      subtitle={t('automation.create.subtitle')}
      onClose={onClose}
      onSubmit={() => onContinue(choice)}
      initialFocus='input[type="radio"]:checked'
      className="omni-create-choice"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit">
            {t('automation.create.continue')}
          </Button>
        </>
      }
    >
      <div className="omni-create-choice__grid" role="radiogroup" aria-label={t(`automation.create.${kind}.title`)}>
        {CHOICES.map((item) => (
          <label key={item.id} className={`omni-create-choice__card ${choice === item.id ? 'is-checked' : ''}`}>
            <input type="radio" name={name} value={item.id} checked={choice === item.id} onChange={() => setChoice(item.id)} className="visually-hidden" />
            <span className={`omni-create-choice__badge omni-create-choice__badge--${item.tone}`} aria-hidden="true">
              {item.badge}
            </span>
            <span className="omni-create-choice__title">{t(`automation.create.${kind}.${item.id}.title`)}</span>
            <span className="omni-create-choice__text">{t(`automation.create.${kind}.${item.id}.text`)}</span>
          </label>
        ))}
      </div>
    </Modal>
  )
}

export default CreateChoiceDialog
