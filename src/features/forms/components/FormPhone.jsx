// =============================================================
// <FormPhone /> – Figma "Preview in WhatsApp" phone
//   phone: radius 26, padding 7, navy (#0B1538); screen white, radius 20
//   top bar: ✕ · form name · ⋮
//   each field: label + 34px box (radius 8, border #D7DBE8, padding 8 10)
//     dropdown → "Choose a city" + ⌄ · single choice → radio list (W-12) ·
//     date → box with a calendar icon · long text → taller box
//   "Send details" – green (#1DAA61), full width, radius 999, 36px
// Read-only picture of the form (nothing is focusable).
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'

function PreviewField({ field }) {
  const { t } = useTranslation()
  const label = field.label.trim() || t('forms.builder.untitled')

  return (
    <div className="omni-form-phone__field">
      <span className="omni-form-phone__label">{label}</span>
      {field.type === 'choice' ? (
        <span className="omni-form-phone__choices">
          {(field.options.some((option) => option.trim()) ? field.options.filter((option) => option.trim()) : [t('forms.builder.optionN', { n: 1 }), t('forms.builder.optionN', { n: 2 })]).map(
            (option, index) => (
              <span key={index} className="omni-form-phone__choice">
                <span className="omni-form-phone__radio" />
                <bdi>{option}</bdi>
              </span>
            ),
          )}
        </span>
      ) : (
        <span className={`omni-form-phone__box ${field.type === 'long' ? 'is-long' : ''}`}>
          <bdi className="omni-form-phone__placeholder">{field.placeholder || t(`forms.preview.placeholders.${field.type}`)}</bdi>
          {field.type === 'dropdown' && <Icon name="chevron-down" size={13} />}
          {field.type === 'date' && <Icon name="calendar" size={13} />}
        </span>
      )}
    </div>
  )
}

function FormPhone({ form, className = '' }) {
  const { t } = useTranslation()

  return (
    <div className={`omni-form-phone ${className}`} role="img" aria-label={t('forms.preview.label')}>
      <div className="omni-form-phone__screen" dir="auto">
        <div className="omni-form-phone__bar">
          <Icon name="x" size={14} />
          <bdi className="omni-form-phone__title">{form.name.trim() || t('forms.builder.untitledForm')}</bdi>
          <Icon name="more-vertical" size={14} />
        </div>
        {form.fields.length === 0 && <p className="omni-form-phone__empty">{t('forms.preview.noFields')}</p>}
        {form.fields.map((field) => (
          <PreviewField key={field.id} field={field} />
        ))}
        <span className="omni-form-phone__send">
          <bdi>{form.submitLabel.trim() || t('forms.builder.submitDefault')}</bdi>
        </span>
      </div>
    </div>
  )
}

export default FormPhone
