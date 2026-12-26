// =============================================================
// Website › Contact leads – helpers
//   PAGE_SIZE                       25 rows (Figma "Rows per page 25")
//   filterLeads(leads, query)       name, email or mobile contains the text (GAP-L04)
//   useLeadDates() → { received, full }
//     received(iso)  table: "Today, 10:12" · "Yesterday" · "09 Dec" ·
//                    "28 Feb 2024" (another year) (GAP-L01)
//     full(iso)      drawer: "Today, 10:12" · "Yesterday, 09:10" · "28 Feb 2024, 07:57"
// =============================================================
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'
import { daysBetween, toISODate, today } from '@/shared/utils/date'

export const PAGE_SIZE = 25

export function filterLeads(leads, query = '') {
  const text = query.trim().toLowerCase()
  if (!text) return leads
  return leads.filter((lead) => [lead.name, lead.email, lead.mobile].some((value) => value.toLowerCase().includes(text)))
}

export function useLeadDates() {
  const { t } = useTranslation()
  const { locale } = useFormat()

  return useMemo(() => {
    // Day first in English, as Figma ("09 Dec"); Arabic uses its own order
    const region = locale.replace(/^en\b/, 'en-GB')
    const clock = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const dayMonth = new Intl.DateTimeFormat(region, { day: '2-digit', month: 'short' })
    const dayMonthYear = new Intl.DateTimeFormat(region, { day: '2-digit', month: 'short', year: 'numeric' })
    const daysAgo = (date) => daysBetween(toISODate(date), today())

    const received = (iso) => {
      if (!iso) return '—'
      const date = new Date(iso)
      const days = daysAgo(date)
      if (days === 0) return t('admin.contactLeads.time.today', { time: clock.format(date) })
      if (days === 1) return t('admin.contactLeads.time.yesterday')
      return (date.getFullYear() === new Date().getFullYear() ? dayMonth : dayMonthYear).format(date)
    }

    const full = (iso) => {
      if (!iso) return '—'
      const date = new Date(iso)
      const days = daysAgo(date)
      const time = clock.format(date)
      if (days === 0) return t('admin.contactLeads.time.today', { time })
      if (days === 1) return t('admin.contactLeads.time.yesterdayAt', { time })
      return t('admin.contactLeads.time.dateAt', { date: dayMonthYear.format(date), time })
    }

    return { received, full }
  }, [locale, t])
}
