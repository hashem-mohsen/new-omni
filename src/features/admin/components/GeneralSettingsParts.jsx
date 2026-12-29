// =============================================================
// Settings › General – building blocks
//   <LogoField logo file appName onChange />
//       [W] Logo · "PNG or JPG, up to 200 KB." · [⤒ Replace] [Remove]
//       tile = saved logo (contain), the picked file's preview, or the first
//       letter of the platform name when there is none / it fails (GAP-G04).
//       The file is uploaded with Save (GAP-G02); Remove only drops a file
//       picked but not saved yet (GAP-G03).
//   <SettingToggle title text checked onChange />  title + hint · switch
//   <TutorialField label value onChange />          ▷ + YouTube link (GAP-G10)
// =============================================================
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import FormField, { FieldError, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Switch from '@/shared/components/Switch/Switch'
import { COVER_MAX_SIZE, COVER_TYPES, mediaUrl } from '../pages.utils'

export function LogoField({ logo, file, appName, onChange, disabled = false }) {
  const { t } = useTranslation()
  const inputRef = useRef(null)
  const [error, setError] = useState(null)
  const [broken, setBroken] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const pick = (picked) => {
    setError(null)
    if (!picked) return
    if (!COVER_TYPES.includes(picked.type)) return setError(t('admin.general.logo.type'))
    if (picked.size > COVER_MAX_SIZE) return setError(t('admin.general.logo.size'))
    onChange(picked)
  }

  const source = preview ?? (logo && !broken ? mediaUrl(logo) : null)
  const initial = appName.trim().charAt(0).toUpperCase() || 'W'

  return (
    <div className="omni-admin-general__logo">
      <span className="omni-admin-general__logo-tile">
        {source ? <img src={source} alt={t('admin.general.logo.alt')} onError={() => !preview && setBroken(true)} /> : <span aria-hidden="true">{initial}</span>}
      </span>
      <div className="omni-admin-general__logo-body">
        <span className="omni-admin-general__logo-title">{t('admin.general.logo.label')}</span>
        <span className="omni-admin-general__hint">{t('admin.general.logo.hint')}</span>
        <div className="omni-admin-general__logo-actions">
          <input
            ref={inputRef}
            type="file"
            accept={COVER_TYPES.join(',')}
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              pick(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <Button size="sm" icon="upload" disabled={disabled} onClick={() => inputRef.current?.click()}>
            {t(logo || file ? 'admin.general.logo.replace' : 'admin.general.logo.upload')}
          </Button>
          {file && (
            <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onChange(null)}>
              {t('admin.general.logo.remove')}
            </Button>
          )}
        </div>
        {error && <FieldError>{error}</FieldError>}
      </div>
    </div>
  )
}

export function SettingToggle({ title, text, checked, onChange }) {
  return (
    <div className="omni-admin-general__toggle">
      <span className="omni-admin-general__toggle-text">
        <span className="omni-admin-general__toggle-title">{title}</span>
        <span className="omni-admin-general__hint">{text}</span>
      </span>
      <Switch checked={checked} onChange={onChange} label={<span className="visually-hidden">{title}</span>} />
    </div>
  )
}

export function TutorialField({ label, value, onChange }) {
  return (
    <FormField label={label}>
      {(id) => (
        <TextInput
          id={id}
          type="url"
          dir="ltr"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://youtu.be/…"
          prefix={<Icon name="play" size={14} className="omni-admin-general__affix" />}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FormField>
  )
}
