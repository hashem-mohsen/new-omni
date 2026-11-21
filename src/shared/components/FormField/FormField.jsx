// =============================================================
// Form building blocks
// -------------------------------------------------------------
// <FormField /> – label (+ required star / "(optional)") + control + hint/error
//   <FormField label="Campaign name" required>
//     {(id, describedBy) => <TextInput id={id} aria-describedby={describedBy} … />}
//   </FormField>
//   `children` is a function receiving the generated input id (+ hint id),
//   so the <label for> always matches without passing ids around.
//
// <TextInput /> – 40px input; `suffix` renders inside on the end side (counter, icon)
// <TextArea />  – same look, multi-line
// <FieldLabel /> – just the label row (for groups like a radio grid: use as <legend>)
// <FieldError /> – "⚠ message" line for groups that have no single input
// =============================================================
import { useId } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import './FormField.scss'

export function FieldLabel({ as: Tag = 'span', required, optional, htmlFor, id, children }) {
  return (
    <Tag className="omni-field__label" htmlFor={htmlFor} id={id}>
      {children}
      {required && (
        <span className="omni-field__required" aria-hidden="true">
          {' '}*
        </span>
      )}
      {optional && <span className="omni-field__optional"> {optional}</span>}
    </Tag>
  )
}

export function FieldError({ children }) {
  return (
    <p className="omni-field__error" role="alert">
      <Icon name="alert-circle" size={13} />
      {children}
    </p>
  )
}

function FormField({ label, required, optional, hint, error, className = '', children }) {
  const id = useId()
  const hintId = `${id}-hint`
  const message = error || hint

  return (
    <div className={`omni-field ${error ? 'has-error' : ''} ${className}`}>
      <FieldLabel as="label" htmlFor={id} required={required} optional={optional}>
        {label}
      </FieldLabel>
      {children(id, message ? hintId : undefined)}
      {message && (
        <p id={hintId} className="omni-field__hint" role={error ? 'alert' : undefined}>
          {message}
        </p>
      )}
    </div>
  )
}

export function TextInput({ suffix, prefix, className = '', ...rest }) {
  return (
    <span className={`omni-input ${className}`}>
      {prefix && <span className="omni-input__affix">{prefix}</span>}
      <input {...rest} />
      {suffix && <span className="omni-input__affix">{suffix}</span>}
    </span>
  )
}

export function TextArea({ className = '', ...rest }) {
  return <textarea className={`omni-textarea ${className}`} {...rest} />
}

export default FormField
