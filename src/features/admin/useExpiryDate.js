// =============================================================
// useExpiryDate – plan_expire (ms) → "02 Dec 2027" (day first in English,
// as Figma); null → "—". Arabic uses its own order.
// =============================================================
import { useMemo } from 'react'
import { useFormat } from '@/shared/hooks/useFormat'

export function useExpiryDate() {
  const { locale } = useFormat()
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(locale.replace(/^en\b/, 'en-GB'), { day: '2-digit', month: 'short', year: 'numeric' })
    return (ms) => (ms ? format.format(new Date(ms)) : '—')
  }, [locale])
}
