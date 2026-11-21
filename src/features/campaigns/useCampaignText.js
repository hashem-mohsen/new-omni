// =============================================================
// useCampaignText – localized strings derived from campaign dates
//   const { dateRange, timing, statusLabel } = useCampaignText()
//   date("2026-11-20") → "Nov 20, 2026" · shortDate(…) → "Nov 20"
//   dateRange(c) → "Nov 5 – Nov 30, 2026"
//   timing(c)    → { text: "18 days left" } | { text: "Ends tomorrow", soon: true } | null
// =============================================================
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'
import { daysBetween, fromISODate, today } from '@/shared/utils/date'
import { getStatus, hasValidDates } from './campaigns.utils'

export function useCampaignText() {
  const { t } = useTranslation()
  const { locale } = useFormat()

  return useMemo(() => {
    const monthDay = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
    const full = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' })
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

    const date = (value) => full.format(fromISODate(value))
    const shortDate = (value) => monthDay.format(fromISODate(value))

    // Same year → year only once ("Nov 5 – Nov 30, 2026")
    const dateRange = ({ startDate, endDate }) => {
      const start = fromISODate(startDate)
      const end = fromISODate(endDate)
      const first = start.getFullYear() === end.getFullYear() ? monthDay.format(start) : full.format(start)
      return `${first} – ${full.format(end)}`
    }

    // "2 months ago" / "1 year ago"
    const ago = (days) => {
      if (days < 30) return relative.format(-days, 'day')
      const months = Math.round(days / 30)
      if (months < 12) return relative.format(-months, 'month')
      return relative.format(-Math.max(1, Math.round(days / 365)), 'year')
    }

    const timing = (campaign, now = today()) => {
      if (!hasValidDates(campaign)) return campaign.startDate || campaign.endDate ? null : { text: t('campaigns.timing.noDates'), muted: true }
      const status = getStatus(campaign, now)
      if (status === 'active') {
        const left = daysBetween(now, campaign.endDate)
        if (left === 0) return { text: t('campaigns.timing.endsToday'), soon: true }
        if (left === 1) return { text: t('campaigns.timing.endsTomorrow'), soon: true }
        return { text: t('campaigns.timing.daysLeft', { count: left }) }
      }
      if (status === 'upcoming') {
        const until = daysBetween(now, campaign.startDate)
        return { text: until === 1 ? t('campaigns.timing.startsTomorrow') : t('campaigns.timing.startsIn', { count: until }) }
      }
      if (status === 'completed') return { text: t('campaigns.timing.ended', { when: ago(daysBetween(campaign.endDate, now)) }) }
      return null
    }

    const statusLabel = (status) => t(`campaigns.status.${status}`)

    return { date, shortDate, dateRange, timing, statusLabel }
  }, [locale, t])
}
