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
//
// <FloatingInput /> – tall input whose label sits inside: big while empty,
//   small above the value once filled (Figma auth screens, 56px / lg 60px)
//   <FloatingInput label="Email address" type="email" value={email}
//                  onChange={(e) => setEmail(e.target.value)} error={errors.email} />
//   `prefix` / `suffix` render inside the box (country picker, eye button);
//   `inputAs` swaps the <input> for a component that renders one
//   (e.g. the phone-number input). `hint` / `error` show below it.
// <PasswordInput /> – FloatingInput + 👁 show/hide button
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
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

export function FloatingInput({
  label,
  error,
  hint,
  size = 'md',
  prefix,
  suffix,
  inputAs: InputTag = 'input',
  className = '',
  id: idProp,
  ...inputProps
}) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const hasValue = inputProps.value !== undefined && inputProps.value !== null && inputProps.value !== ''

  return (
    <div className={`omni-float omni-float--${size} ${error ? 'has-error' : ''} ${className}`}>
      <div className={`omni-float__box ${hasValue ? 'has-value' : ''}`}>
        {prefix}
        <span className="omni-float__control">
          <InputTag
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            {...inputProps}
          />
          <label htmlFor={id} className="omni-float__label">
            {label}
          </label>
        </span>
        {suffix}
      </div>
      {error ? (
        <div id={messageId}>
          <FieldError>{error}</FieldError>
        </div>
      ) : (
        hint && (
          <p id={messageId} className="omni-float__hint">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function PasswordInput(props) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <FloatingInput
      {...props}
      type={visible ? 'text' : 'password'}
      suffix={
        <button
          type="button"
          className="omni-float__icon-btn"
          aria-label={t(visible ? 'common.hidePassword' : 'common.showPassword')}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={20} />
        </button>
      }
    />
  )
}

export default FormField
