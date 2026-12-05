// =============================================================
// <GeneralSection /> – Figma "Settings — General"
//   logo tile 56 (radius 14, gold) · Change logo (PNG / JPG up to 2 MB, preview – S-05)
//   Workspace name · Workspace URL ("nile-retail" + ".omni.app")
//   Default language · Text direction (follows the language, can be changed – S-04)
//   Time zone · Date format
//   grey note: "Switching to Arabic sets the interface to right-to-left…"
// Saving does not change the language of the screen you are on (S-04).
// =============================================================
import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import FormField, { FieldError, TextInput } from '@/shared/components/FormField/FormField'
import { DATE_FORMATS, DIRECTION_OPTIONS, LANGUAGE_OPTIONS, TIME_ZONES, URL_SUFFIX } from '../settings.mock'
import { LOGO_MAX_BYTES, LOGO_TYPES } from '../settings.utils'

function GeneralSection({ values, errors, onChange }) {
  const { t } = useTranslation()
  const fileRef = useRef(null)
  const logoErrorId = useId()
  const [logoError, setLogoError] = useState(null)

  const error = (field) => (errors[field] ? t(`settings.errors.${errors[field]}`) : undefined)
  const select = (field, options) => ({
    value: values[field],
    options,
    onChange: (value) => onChange({ [field]: value }),
  })

  const pickLogo = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!LOGO_TYPES.includes(file.type)) return setLogoError('logoType')
    if (file.size > LOGO_MAX_BYTES) return setLogoError('logoSize')
    setLogoError(null)
    const reader = new FileReader()
    reader.onload = () => onChange({ logo: reader.result })
    reader.readAsDataURL(file)
  }

  return (
    <div className="omni-settings__general">
      <div className="omni-settings__logo-row">
        <span className="omni-settings__logo" aria-hidden="true">
          {values.logo ? <img src={values.logo} alt="" /> : 'O'}
        </span>
        <Button className="omni-settings__btn" onClick={() => fileRef.current?.click()} aria-describedby={logoError ? logoErrorId : undefined}>
          {t('settings.general.changeLogo')}
        </Button>
        <input ref={fileRef} type="file" accept={LOGO_TYPES.join(',')} hidden onChange={pickLogo} />
      </div>
      {logoError && (
        <div id={logoErrorId}>
          <FieldError>{t(`settings.errors.${logoError}`)}</FieldError>
        </div>
      )}

      <div className="omni-settings__grid">
        <FormField label={t('settings.general.name')} error={error('name')}>
          {(id, describedBy) => (
            <TextInput id={id} aria-describedby={describedBy} dir="auto" value={values.name} onChange={(event) => onChange({ name: event.target.value })} />
          )}
        </FormField>
        <FormField label={t('settings.general.url')} error={error('url')}>
          {(id, describedBy) => (
            // The address reads left to right in Arabic too
            <div dir="ltr">
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={values.url}
                suffix={<span className="omni-settings__suffix">{URL_SUFFIX}</span>}
                onChange={(event) => onChange({ url: event.target.value.toLowerCase() })}
              />
            </div>
          )}
        </FormField>
        <FormField label={t('settings.general.language')}>
          {(id) => (
            <Select
              id={id}
              label={t('settings.general.language')}
              {...select('language', LANGUAGE_OPTIONS.map((value) => ({ value, label: t(`settings.general.languages.${value}`) })))}
              onChange={(language) => onChange({ language, direction: language === 'ar' ? 'rtl' : 'ltr' })}
            />
          )}
        </FormField>
        <FormField label={t('settings.general.direction')}>
          {(id) => <Select id={id} label={t('settings.general.direction')} {...select('direction', DIRECTION_OPTIONS.map((value) => ({ value, label: t(`settings.general.directions.${value}`) })))} />}
        </FormField>
        <FormField label={t('settings.general.timeZone')}>
          {(id) => (
            <Select
              id={id}
              label={t('settings.general.timeZone')}
              {...select('timeZone', TIME_ZONES.map((zone) => ({ value: zone.id, label: `(GMT${zone.offset}) ${t(`settings.general.zones.${zone.id.replace('/', '_')}`)}` })))}
            />
          )}
        </FormField>
        <FormField label={t('settings.general.dateFormat')}>
          {(id) => <Select id={id} label={t('settings.general.dateFormat')} {...select('dateFormat', DATE_FORMATS.map((value) => ({ value, label: value })))} />}
        </FormField>
      </div>

      <p className="omni-settings__note">{t('settings.general.note')}</p>
    </div>
  )
}

export default GeneralSection
