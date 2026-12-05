// =============================================================
// <TemplateDialog /> – Figma "Template library — Use template"
//   category pill · name · description · ✕
//   "What's inside · 7 steps" (numbered: type · text) on #F7F8FA, radius 12
//   Use on: WhatsApp number (both categories – GAP-10)
//   note "We'll create a draft copy…" · Cancel · Use template
// Use template → a draft opens in the Chatbot builder (WhatsApp chatbot) or
// the Flow editor (External event) – decision GAP-09.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Pill from '@/shared/components/Pill/Pill'
import Notice from '@/shared/components/Notice/Notice'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import FormField from '@/shared/components/FormField/FormField'
import { formatPhone } from '@/features/contacts/contacts.utils'
import { useAutomation } from '../automationStore'
import { CATEGORY_TONES, templateTree } from '../automation.utils'

function TemplateDialog({ template, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { numbers } = useAutomation()
  const [numberId, setNumberId] = useState(numbers[0]?.id ?? '')
  const text = (key) => t(`automation.library.items.${template.id}.${key}`)

  const use = () => {
    const number = numbers.find((item) => item.id === numberId)
    const kind = template.category === 'chatbot' ? 'chatbots' : 'flows'
    const draft = {
      name: text('name'),
      description: text('description'),
      channel: 'whatsapp',
      status: 'draft',
      tree: templateTree(template, t, `${t('automation.channels.whatsapp')} · ${number?.name ?? ''}`),
    }
    navigate(`/automation/${kind}/new`, { state: { draft } })
  }

  return (
    <Modal
      variant="plain"
      title={
        <>
          <Pill tone={CATEGORY_TONES[template.category]} size="sm" className="omni-template-dialog__category">
            {t(`automation.library.categories.${template.category}`)}
          </Pill>
          <span className="omni-template-dialog__name">{text('name')}</span>
        </>
      }
      subtitle={text('description')}
      onClose={onClose}
      onSubmit={use}
      className="omni-template-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit">
            {t('automation.library.use')}
          </Button>
        </>
      }
    >
      <section className="omni-template-steps" aria-label={t('automation.library.inside', { count: template.steps.length })}>
        <h3>{t('automation.library.inside', { count: template.steps.length })}</h3>
        <ol>
          {template.steps.map((type, index) => (
            <li key={index}>
              <span className="omni-template-steps__no">{index + 1}</span>
              <span className="omni-template-steps__type">{t(`automation.library.stepTypes.${type}`)}</span>
              <span className="omni-template-steps__text">{t(`automation.library.items.${template.id}.steps.${index}`)}</span>
            </li>
          ))}
        </ol>
      </section>

      <FormField label={t('automation.library.useOn')}>
        {(id) => (
          <Select
            id={id}
            label={t('automation.library.useOn')}
            value={numberId}
            onChange={setNumberId}
            menuSize="lg"
            options={numbers.map((item) => ({
              value: item.id,
              label: `${item.name} · ${formatPhone(item.phone)}`,
              prefix: <PlatformMark platform="whatsapp" variant="social" size={18} />,
            }))}
          />
        )}
      </FormField>

      <Notice tone="neutral" icon="info">
        {t('automation.library.draftNote')}
      </Notice>
    </Modal>
  )
}

export default TemplateDialog
