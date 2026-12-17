// =============================================================
// Admin login fields (Figma "Admin login"): label above a 40px input
// with an icon inside, error line under it.
//   <AdminAuthField label="Email" icon="mail" type="email" value={…} error="Enter your email." />
//   <AdminAuthField label="Password" icon="lock" password value={…} invalid />
// `password` adds the 👁 show / hide button. `invalid` only turns the
// border red (wrong credentials – the message is in the alert above).
// Built from the shared FormField pieces (FieldLabel, TextInput, FieldError).
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { FieldError, FieldLabel, TextInput } from '@/shared/components/FormField/FormField'

function AdminAuthField({ label, icon, error, invalid = false, password = false, ...inputProps }) {
  const { t } = useTranslation()
  const id = useId()
  const errorId = `${id}-error`
  const [visible, setVisible] = useState(false)
  const hasError = Boolean(error) || invalid

  return (
    <div className={`omni-field omni-admin-auth__field ${hasError ? 'has-error' : ''}`}>
      <FieldLabel as="label" htmlFor={id}>
        {label}
      </FieldLabel>
      <TextInput
        id={id}
        prefix={<Icon name={icon} size={15} />}
        suffix={
          password && (
            <button
              type="button"
              className="omni-admin-auth__eye"
              aria-label={t(visible ? 'common.hidePassword' : 'common.showPassword')}
              aria-pressed={visible}
              onClick={() => setVisible((value) => !value)}
            >
              <Icon name={visible ? 'eye-off' : 'eye'} size={16} />
            </button>
          )
        }
        aria-invalid={hasError || undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
        type={password ? (visible ? 'text' : 'password') : inputProps.type}
      />
      {error && (
        <div id={errorId}>
          <FieldError>{error}</FieldError>
        </div>
      )}
    </div>
  )
}

export default AdminAuthField
