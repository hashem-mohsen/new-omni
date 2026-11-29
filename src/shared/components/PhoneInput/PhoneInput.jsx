// =============================================================
// <PhoneInput /> – country picker (flag + calling code) + mobile number
// -------------------------------------------------------------
//   const [phone, setPhone] = useState('')          // "+201001234567" (E.164)
//   <PhoneInput label="Mobile number" value={phone} onChange={setPhone}
//               defaultCountry="EG" error={errors.phone} hint="…" />
// Validate with isValidPhoneNumber(phone) from 'react-phone-number-input/input'.
//
// variant="field" – compact 40px form field for <FormField /> (Figma
// "Add contact": "+20 ⌄ │ 100 554 7712", no flag, no floating label):
//   <FormField label="Phone number" required error={error}>
//     {(id, describedBy) => (
//       <PhoneInput variant="field" id={id} aria-describedby={describedBy}
//                   invalid={Boolean(error)} value={phone} onChange={setPhone} />
//     )}
//   </FormField>
// `invalid` adds the red "!" on the end side.
// Built on <FloatingInput /> (same box, label, error). Formatting, flags and
// per-country validation come from react-phone-number-input; flags are
// bundled SVGs (no CDN). Country names follow the app language.
// =============================================================
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PhoneNumberInput, { getCountries, getCountryCallingCode, parsePhoneNumber } from 'react-phone-number-input/input'
import flags from 'react-phone-number-input/flags'
import countryNamesEn from 'react-phone-number-input/locale/en.json'
import countryNamesAr from 'react-phone-number-input/locale/ar.json'
import Icon from '@/shared/components/Icon/Icon'
import { FloatingInput } from '@/shared/components/FormField/FormField'
import './PhoneInput.scss'

const COUNTRY_NAMES = { en: countryNamesEn, ar: countryNamesAr }

function CountryPicker({ country, onChange, showFlag = true }) {
  const { t, i18n } = useTranslation()
  const names = COUNTRY_NAMES[i18n.language] ?? countryNamesEn

  // Every supported country, sorted by its name in the current language
  const options = useMemo(
    () =>
      getCountries()
        .map((code) => ({ code, name: names[code] ?? code, dial: getCountryCallingCode(code) }))
        .sort((a, b) => a.name.localeCompare(b.name, i18n.language)),
    [names, i18n.language],
  )

  const Flag = flags[country]

  return (
    <span className="omni-phone__country">
      {/* What you see: flag + code + chevron. The native <select> on top does the picking. */}
      {showFlag && (
        <span className="omni-phone__flag" aria-hidden="true">
          {Flag && <Flag title="" />}
        </span>
      )}
      <span className="omni-phone__dial" dir="ltr">
        +{getCountryCallingCode(country)}
      </span>
      <Icon name="chevron-down" size={14} className="omni-phone__chevron" />
      <select
        className="omni-phone__select"
        value={country}
        aria-label={t('common.country')}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name} (+{option.dial})
          </option>
        ))}
      </select>
    </span>
  )
}

function PhoneInput({ value, onChange, defaultCountry = 'EG', variant = 'floating', invalid = false, ...rest }) {
  const [country, setCountry] = useState(() => parsePhoneNumber(value ?? '')?.country ?? defaultCountry)

  // Keep the typed digits when the country changes, only the code is swapped
  const changeCountry = (next) => {
    setCountry(next)
    const national = parsePhoneNumber(value ?? '')?.nationalNumber
    onChange(national ? `+${getCountryCallingCode(next)}${national}` : '')
  }

  if (variant === 'field') {
    return (
      <span className={`omni-input omni-phone omni-phone--field ${invalid ? 'is-invalid' : ''}`}>
        <CountryPicker country={country} onChange={changeCountry} showFlag={false} />
        <PhoneNumberInput
          {...rest}
          type="tel"
          autoComplete="tel-national"
          dir="ltr"
          country={country}
          // Digits after the code shown by the picker – "50 412 8890", no trunk "0"
          international
          aria-invalid={invalid || undefined}
          value={value || undefined}
          onChange={(next) => onChange(next ?? '')}
        />
        {invalid && <Icon name="exclamation" size={14} className="omni-phone__alert" />}
      </span>
    )
  }

  return (
    <FloatingInput
      {...rest}
      className="omni-phone"
      inputAs={PhoneNumberInput}
      type="tel"
      autoComplete="tel-national"
      dir="ltr"
      country={country}
      value={value || undefined}
      onChange={(next) => onChange(next ?? '')}
      prefix={<CountryPicker country={country} onChange={changeCountry} />}
    />
  )
}

export default PhoneInput
