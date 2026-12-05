// =============================================================
// <AiDraftDialog /> – Figma "Flows — Create with AI (describe)"
//   "Create a flow with AI" [AI] · description textarea (counter /1000)
//   "Try an example" chips (fill the textarea) · note · Cancel · Generate draft
// Chatbots reuse it with their own texts (decision GAP-11). Generating shows
// a loading button; the mock returns the Figma example (decision GAP-12),
// then the editor opens with the draft (router state).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Chip from '@/shared/components/Chip/Chip'
import Notice from '@/shared/components/Notice/Notice'
import FormField, { TextArea } from '@/shared/components/FormField/FormField'
import { useAutomation } from '../automationStore'

const MAX = 1000
const EXAMPLES = ['instagram', 'reminder', 'vip']

function AiDraftDialog({ kind, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { generateDraft } = useAutomation()
  const [prompt, setPrompt] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const error = attempted && !prompt.trim() ? t('automation.ai.required') : undefined

  const generate = async () => {
    setAttempted(true)
    if (!prompt.trim()) return
    setBusy(true)
    setFailed(false)
    try {
      const tree = await generateDraft(kind, prompt.trim())
      const draft = {
        name: t(`automation.ai.${kind}.draftName`),
        description: '',
        channel: 'whatsapp',
        status: 'draft',
        ai: true,
        tree,
      }
      navigate(`/automation/${kind}/new`, { state: { draft } })
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <Modal
      variant="plain"
      title={
        <>
          {t(`automation.ai.${kind}.title`)} <span className="omni-ai-badge">{t('automation.ai.badge')}</span>
        </>
      }
      subtitle={t('automation.ai.subtitle')}
      onClose={onClose}
      onSubmit={generate}
      className="omni-ai-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={busy}>
            {t(busy ? 'automation.ai.generating' : 'automation.ai.generate')}
          </Button>
        </>
      }
    >
      <FormField label={<span className="visually-hidden">{t('automation.ai.describe')}</span>} error={error}>
        {(id, describedBy) => (
          <div className="omni-ai-dialog__box">
            <TextArea
              id={id}
              aria-describedby={describedBy}
              dir="auto"
              rows={4}
              maxLength={MAX}
              value={prompt}
              placeholder={t(`automation.ai.${kind}.placeholder`)}
              onChange={(event) => setPrompt(event.target.value)}
            />
            <span className="omni-ai-dialog__count" aria-live="polite">
              {prompt.length}/{MAX}
            </span>
          </div>
        )}
      </FormField>

      <div className="omni-ai-dialog__examples">
        <span className="omni-ai-dialog__label">{t('automation.ai.tryExample')}</span>
        <div className="omni-ai-dialog__chips">
          {EXAMPLES.map((id) => (
            <Chip key={id} variant="pill" onClick={() => setPrompt(t(`automation.ai.examples.${id}.prompt`))}>
              {t(`automation.ai.examples.${id}.label`)}
            </Chip>
          ))}
        </div>
      </div>

      {failed ? <Notice tone="danger">{t('automation.ai.failed')}</Notice> : <Notice tone="neutral">{t('automation.ai.note')}</Notice>}
    </Modal>
  )
}

export default AiDraftDialog
