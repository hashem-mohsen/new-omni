// =============================================================
// Website › FAQ – list and dialogs (Figma "Website · FAQ")
//   <FaqList faqs onEdit onDelete />
//       rows: ❔ tile · question / full answer · [Edit] [🗑]
//   <FaqDialog faq? onSaved onClose />
//       new: question * · answer * · Add question → add_faq
//       edit (`faq` given): the same fields filled in → update_faq
//       Saving stays disabled until both fields are filled (GAP-004).
//   <DeleteFaqDialog faq onDeleted onClose />
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import FormField, { FieldError, TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import Modal from '@/shared/components/Modal/Modal'
import Panel from '@/shared/components/Panel/Panel'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { addFaq, deleteFaq, updateFaq } from '../admin.api'

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

export function FaqList({ faqs, onEdit, onDelete }) {
  const { t } = useTranslation()

  return (
    <Panel className="omni-admin-card omni-admin-faq">
      <ul className="omni-admin-faq__list" aria-label={t('admin.faq.title')}>
        {faqs.map((faq) => (
          <li key={faq.id} className="omni-admin-faq__row">
            <span className="omni-admin-faq__tile" aria-hidden="true">
              <Icon name="help-circle" size={15} />
            </span>
            <span className="omni-admin-faq__text">
              <bdi className="omni-admin-faq__question">{faq.question}</bdi>
              <bdi className="omni-admin-faq__answer">{faq.answer}</bdi>
            </span>
            <span className="omni-admin-company__actions">
              <Button size="sm" onClick={() => onEdit(faq)}>
                {t('admin.faq.actions.edit')}
              </Button>
              <IconButton
                icon="trash"
                iconSize={15}
                label={t('admin.faq.actions.delete', { name: faq.question })}
                className="omni-admin-delete-btn"
                onClick={() => onDelete(faq)}
              />
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function FaqDialog({ faq, onSaved, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const editing = Boolean(faq)
  const [values, setValues] = useState(() => ({ question: faq?.question ?? '', answer: faq?.answer ?? '' }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const ready = values.question.trim() !== '' && values.answer.trim() !== ''
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }))

  const save = async () => {
    if (!ready || busy) return
    setBusy(true)
    setError(null)
    try {
      const saved = { question: values.question.trim(), answer: values.answer.trim() }
      if (editing) await updateFaq({ id: faq.id, ...saved })
      else await addFaq(saved)
      onSaved(saved, { editing })
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="md"
      variant="plain"
      title={t(editing ? 'admin.faq.edit.title' : 'admin.faq.new.title')}
      onClose={onClose}
      onSubmit={save}
      className="omni-admin-dialog omni-admin-faq-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={!ready || busy} aria-busy={busy || undefined}>
            {t(busy ? 'admin.faq.saving' : editing ? 'admin.faq.edit.save' : 'admin.faq.new.save')}
          </Button>
        </>
      }
    >
      <FormField label={t('admin.faq.fields.question')} required>
        {(id) => <TextInput id={id} placeholder={t('admin.faq.fields.questionPlaceholder')} value={values.question} onChange={set('question')} />}
      </FormField>
      <FormField label={t('admin.faq.fields.answer')} required>
        {(id) => <TextArea id={id} rows={4} placeholder={t('admin.faq.fields.answerPlaceholder')} value={values.answer} onChange={set('answer')} />}
      </FormField>
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export function DeleteFaqDialog({ faq, onDeleted, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteFaq({ id: faq.id })
      onDeleted(faq)
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.faq.delete.title')}
      subtitle={t('admin.faq.delete.text', { name: faq.question })}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.faq.delete.confirm')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
