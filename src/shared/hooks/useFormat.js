// =============================================================
// useFormat – numbers, money and percents in the current language
// -------------------------------------------------------------
//   const { number, currency, percent, compact } = useFormat()
//   number(12842)      → "12,842"
//   currency(86420)    → "$86,420"
//   percent(12.5)      → "12.5%"   (value is already ×100)
//   compact(1500)      → "1.5K"
//   time(date)         → "10:28 AM"
//   date(date)         → "Feb 12, 2025"
//   monthYear(date)    → "Jan 2023"
// Latin digits are kept in Arabic too ("-u-nu-latn"), so numbers
// look the same as in the Figma design in both languages.
// =============================================================
import { useMemo } from 'react'
import { useLanguage } from '@/shared/hooks/useLanguage'

export function useFormat() {
  const { language } = useLanguage()

  return useMemo(() => {
    const locale = `${language}-u-nu-latn`
    const format = (value, options) => new Intl.NumberFormat(locale, options).format(value)

    return {
      locale,
      number: (value) => format(value),
      currency: (value, code = 'USD') =>
        format(value, { style: 'currency', currency: code, maximumFractionDigits: 0 }),
      percent: (value, digits = 1) =>
        format(value / 100, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }),
      compact: (value) => format(value, { notation: 'compact', maximumFractionDigits: 1 }),
      time: (date) => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(date)),
      date: (date) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(date)),
      monthYear: (date) => new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(new Date(date)),
    }
  }, [language])
}
