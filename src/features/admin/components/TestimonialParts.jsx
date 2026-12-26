// =============================================================
// Website › Testimonials – cards and dialogs (Figma "Website · Testimonials")
//   <TestimonialGrid testimonials onEdit onDelete />
//       2 cards a row (1 below 992px): gold " · title · “quote” ·
//       line · avatar, name / position · [✎] [🗑]
//   <TestimonialDialog testimonial? onSaved onClose />
//       title * · quote * · reviewer name * | reviewer position *
//       new → add_testimonial · edit (`testimonial` given) → update_testimonial
//       Saving stays disabled until every field is filled (GAP-T03, all required).
//   <DeleteTestimonialDialog testimonial onDeleted onClose />
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import FormField, { FieldError, TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import Modal from '@/shared/components/Modal/Modal'
import Panel from '@/shared/components/Panel/Panel'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { addTestimonial, deleteTestimonial, updateTestimonial } from '../admin.api'

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

// Quotation marks the quote may already carry are dropped, then “…” added
// once (GAP-T01)
const QUOTE_MARKS = /^["'“”„«»‘’\s]+|["'“”„«»‘’\s]+$/g
const quoted = (text) => `“${text.replace(QUOTE_MARKS, '')}”`

export function TestimonialGrid({ testimonials, onEdit, onDelete }) {
  const { t } = useTranslation()

  return (
    <ul className="omni-admin-testimonials" aria-label={t('admin.testimonials.title')}>
      {testimonials.map((item) => (
        <li key={item.id}>
          <Panel as="article" className="omni-admin-card omni-admin-testimonial">
            <Icon name="quote" size={20} className="omni-admin-testimonial__mark" />
            <h2 className="omni-admin-testimonial__title">
              <bdi>{item.title}</bdi>
            </h2>
            <p className="omni-admin-testimonial__quote">
              <bdi>{quoted(item.quote)}</bdi>
            </p>
            <footer className="omni-admin-testimonial__footer">
              <Avatar name={item.name} size={34} className="omni-admin-avatar--soft" />
              <span className="omni-admin-list__text">
                <bdi className="omni-admin-list__title">{item.name}</bdi>
                {item.position && <bdi className="omni-admin-list__detail">{item.position}</bdi>}
              </span>
              <span className="omni-admin-company__actions">
                <IconButton icon="edit" iconSize={28} className="omni-admin-edit-btn" label={t('admin.testimonials.actions.edit', { name: item.name })} onClick={() => onEdit(item)} />
                <IconButton
                  icon="trash"
                  iconSize={15}
                  label={t('admin.testimonials.actions.delete', { name: item.name })}
                  className="omni-admin-delete-btn"
                  onClick={() => onDelete(item)}
                />
              </span>
            </footer>
          </Panel>
        </li>
      ))}
    </ul>
  )
}

export function TestimonialDialog({ testimonial, onSaved, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const editing = Boolean(testimonial)
  const [values, setValues] = useState(() => ({
    title: testimonial?.title ?? '',
    quote: testimonial?.quote ?? '',
    name: testimonial?.name ?? '',
    position: testimonial?.position ?? '',
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const ready = values.title.trim() !== '' && values.quote.trim() !== '' && values.name.trim() !== '' && values.position.trim() !== ''
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }))

  const save = async () => {
    if (!ready || busy) return
    setBusy(true)
    setError(null)
    try {
      const saved = { title: values.title.trim(), quote: values.quote.trim(), name: values.name.trim(), position: values.position.trim() }
      if (editing) await updateTestimonial({ id: testimonial.id, ...saved })
      else await addTestimonial(saved)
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
      title={t(editing ? 'admin.testimonials.edit.title' : 'admin.testimonials.new.title')}
      onClose={onClose}
      onSubmit={save}
      className="omni-admin-dialog omni-admin-testimonial-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={!ready || busy} aria-busy={busy || undefined}>
            {t(busy ? 'admin.testimonials.saving' : editing ? 'admin.testimonials.edit.save' : 'admin.testimonials.new.save')}
          </Button>
        </>
      }
    >
      <FormField label={t('admin.testimonials.fields.title')} required>
        {(id) => <TextInput id={id} placeholder={t('admin.testimonials.fields.titlePlaceholder')} value={values.title} onChange={set('title')} />}
      </FormField>
      <FormField label={t('admin.testimonials.fields.quote')} required>
        {(id) => <TextArea id={id} rows={3} placeholder={t('admin.testimonials.fields.quotePlaceholder')} value={values.quote} onChange={set('quote')} />}
      </FormField>
      <div className="omni-admin-template-dialog__row">
        <FormField label={t('admin.testimonials.fields.name')} required>
          {(id) => <TextInput id={id} placeholder={t('admin.testimonials.fields.namePlaceholder')} value={values.name} onChange={set('name')} />}
        </FormField>
        <FormField label={t('admin.testimonials.fields.position')} required>
          {(id) => <TextInput id={id} placeholder={t('admin.testimonials.fields.positionPlaceholder')} value={values.position} onChange={set('position')} />}
        </FormField>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export function DeleteTestimonialDialog({ testimonial, onDeleted, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteTestimonial({ id: testimonial.id })
      onDeleted(testimonial)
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
      title={t('admin.testimonials.delete.title')}
      subtitle={t('admin.testimonials.delete.text', { name: testimonial.name })}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.testimonials.delete.confirm')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
