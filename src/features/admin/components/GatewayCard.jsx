// =============================================================
// <GatewayCard /> (Figma "Payment gateways — Default / Secret shown / Error")
//   card: radius 16, border 1px, padding 20, gap 16
//   [ST] Stripe  • Enabled                                      (switch)
//   Key ID *       [pk_live_51Hx…9Qa2]                (40px, radius 10)
//   Secret key *   [••••••••••••]                 👁  (show / hide)
// Offline payment: Title * · Payment instructions * (72px textarea).
// Off → fields greyed and read-only, no "Enabled" pill.
// `errors` = { [field]: true } – "<Field> is required to enable <Gateway>."
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import Switch from '@/shared/components/Switch/Switch'
import { SecretToggle } from './ChannelParts'

function GatewayCard({ gateway, value, errors = {}, onChange }) {
  const { t } = useTranslation()
  const [shown, setShown] = useState({})
  const name = t(`admin.gateways.names.${gateway.id}`)
  const off = !value.enabled

  const errorText = (key) =>
    errors[key] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t('admin.gateways.errors.required', { field: t(`admin.gateways.fields.${key}`), gateway: name })}
      </>
    )

  return (
    <Panel as="article" className={`omni-admin-card omni-admin-gateway ${off ? 'is-off' : ''}`} aria-label={name}>
      <header className="omni-admin-gateway__header">
        <span className="omni-admin-gateway__logo" aria-hidden="true">
          {gateway.initials}
        </span>
        <div className="omni-admin-gateway__heading">
          <h2 className="omni-admin-gateway__name">{name}</h2>
          {!off && (
            <Pill tone="green" dot size="sm">
              {t('admin.gateways.enabled')}
            </Pill>
          )}
        </div>
        <Switch
          checked={value.enabled}
          onChange={(enabled) => onChange({ enabled })}
          label={<span className="visually-hidden">{t('admin.gateways.toggle', { name })}</span>}
          className="omni-admin-gateway__switch"
        />
      </header>

      {gateway.fields.map((field) => (
        <FormField key={field.key} label={t(`admin.gateways.fields.${field.key}`)} required error={errorText(field.key)}>
          {(id, describedBy) =>
            field.multiline ? (
              <TextArea
                id={id}
                rows={2}
                aria-describedby={describedBy}
                aria-invalid={errors[field.key] ? true : undefined}
                className="omni-admin-gateway__textarea"
                placeholder={t(`admin.gateways.placeholders.${field.key}`)}
                disabled={off}
                value={value[field.key]}
                onChange={(event) => onChange({ [field.key]: event.target.value })}
              />
            ) : (
              <TextInput
                id={id}
                dir="ltr"
                type={field.secret && !shown[field.key] ? 'password' : 'text'}
                autoComplete="off"
                spellCheck={false}
                aria-describedby={describedBy}
                aria-invalid={errors[field.key] ? true : undefined}
                placeholder={t(`admin.gateways.placeholders.${field.key}`)}
                disabled={off}
                value={value[field.key]}
                onChange={(event) => onChange({ [field.key]: event.target.value })}
                suffix={
                  field.secret && (
                    <SecretToggle visible={Boolean(shown[field.key])} disabled={off} onToggle={() => setShown((current) => ({ ...current, [field.key]: !current[field.key] }))} />
                  )
                }
              />
            )
          }
        </FormField>
      ))}
    </Panel>
  )
}

export default GatewayCard
