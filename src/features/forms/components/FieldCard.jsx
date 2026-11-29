// =============================================================
// <FieldCard /> – one field in the form builder (Figma "Fields · 4")
//   ⋮⋮ handle · label / type · Required (switch) · Edit
//   error state: red border + "Add a label for this field." /
//   "Add at least 2 options."
// "Edit" opens the settings inside the card (decision W-01 – no Figma):
//   Label · Placeholder (not for single choice) · Options (dropdown /
//   single choice: add / remove) · Remove field · Done
// Reorder (W-02): drag the card by its handle (HTML5 drag and drop), or
// focus the handle and press Alt + ↑ / ↓.
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Switch from '@/shared/components/Switch/Switch'
import FormField, { FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import { hasOptions } from '../forms.utils'

function FieldCard({ field, index, count, error, open, dragging, dropTarget, onToggle, onChange, onRemove, onMove, onDragStart, onDragEnd, dropProps }) {
  const { t } = useTranslation()
  const label = field.label.trim()
  const setOption = (optionIndex, value) => onChange({ options: field.options.map((option, i) => (i === optionIndex ? value : option)) })

  const handleKeyDown = (event) => {
    if (!event.altKey) return
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault()
      onMove(index, index - 1)
    }
    if (event.key === 'ArrowDown' && index < count - 1) {
      event.preventDefault()
      onMove(index, index + 1)
    }
  }

  return (
    <li className={`omni-field-card ${error ? 'has-error' : ''} ${open ? 'is-open' : ''} ${dragging ? 'is-dragging' : ''} ${dropTarget ? 'is-drop-target' : ''}`} {...dropProps}>
      <div className="omni-field-card__row">
        <button
          type="button"
          className="omni-field-card__handle"
          draggable
          aria-label={t('forms.builder.move', { name: label || t('forms.builder.untitled') })}
          title={t('forms.builder.moveHint')}
          onKeyDown={handleKeyDown}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        >
          <Icon name="grip-vertical" size={14} />
        </button>
        <span className="omni-field-card__text">
          <bdi className={`omni-field-card__label ${label ? '' : 'is-untitled'}`}>{label || t('forms.builder.untitled')}</bdi>
          <span className="omni-field-card__type">{t(`forms.types.${field.type}`)}</span>
          {error && <span className="omni-field-card__error">{t(`forms.builder.errors.${error}`)}</span>}
        </span>
        <Switch className="omni-field-card__required" label={t('forms.builder.required')} checked={field.required} onChange={(required) => onChange({ required })} />
        <button type="button" className="omni-field-card__edit" aria-expanded={open} onClick={onToggle}>
          {t('forms.builder.edit')}
        </button>
      </div>

      {open && (
        <div className="omni-field-card__settings">
          <div className="omni-assets__row">
            <FormField label={t('forms.builder.label')} required error={error === 'label' ? t('forms.builder.errors.label') : undefined}>
              {(id, describedBy) => <TextInput id={id} dir="auto" value={field.label} maxLength={40} aria-describedby={describedBy} onChange={(event) => onChange({ label: event.target.value })} />}
            </FormField>
            {field.type !== 'choice' && (
              <FormField label={t('forms.builder.placeholder')} optional={t('forms.builder.optional')}>
                {(id) => <TextInput id={id} dir="auto" value={field.placeholder} maxLength={40} onChange={(event) => onChange({ placeholder: event.target.value })} />}
              </FormField>
            )}
          </div>

          {hasOptions(field.type) && (
            <div className={`omni-field-card__options ${error === 'options' ? 'has-error' : ''}`} role="group" aria-labelledby={`${field.id}-options`}>
              <FieldLabel id={`${field.id}-options`} required>
                {t('forms.builder.options')}
              </FieldLabel>
              {field.options.map((option, optionIndex) => (
                <div key={optionIndex} className="omni-field-card__option">
                  <TextInput
                    dir="auto"
                    value={option}
                    maxLength={40}
                    placeholder={t('forms.builder.optionN', { n: optionIndex + 1 })}
                    aria-label={t('forms.builder.optionN', { n: optionIndex + 1 })}
                    onChange={(event) => setOption(optionIndex, event.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="x"
                    iconOnly
                    label={t('forms.builder.removeOption', { n: optionIndex + 1 })}
                    disabled={field.options.length <= 1}
                    onClick={() => onChange({ options: field.options.filter((_, i) => i !== optionIndex) })}
                  />
                </div>
              ))}
              <button type="button" className="omni-field-card__link" onClick={() => onChange({ options: [...field.options, ''] })}>
                {t('forms.builder.addOption')}
              </button>
            </div>
          )}

          <div className="omni-field-card__footer">
            <button type="button" className="omni-field-card__link is-danger" onClick={onRemove}>
              {t('forms.builder.removeField')}
            </button>
            <Button size="sm" onClick={onToggle}>
              {t('forms.builder.done')}
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}

export default FieldCard
