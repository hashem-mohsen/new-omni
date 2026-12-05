// =============================================================
// useIntegrationText – dates and labels shared by the Integrations screens
//   when(iso)  → "Today, 13:05" · "Yesterday, 09:10" · "Nov 15, 2026" · "Never"
//   date(iso)  → "Oct 28, 2026"
//   ago(iso)   → "Just now" · "12 min ago" (falls back to when())
//   event(id)  → "New conversation" / "Test event"
// useDeliveryText – the same + webhook deliveries
//   result(d) → "200 OK" · "500 Server error"
//   extra(d)  → "142 ms" (delivered) · "3 attempts" (failed)
// =============================================================
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'
import { daysBetween, toISODate, today } from '@/shared/utils/date'

export function useIntegrationText() {
  const { t } = useTranslation()
  const { locale, date } = useFormat()

  return useMemo(() => {
    const clock = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const daysAgo = (iso) => daysBetween(toISODate(new Date(iso)), today())

    const when = (iso) => {
      if (!iso) return t('integrations.time.never')
      const days = daysAgo(iso)
      const time = clock.format(new Date(iso))
      if (days === 0) return t('integrations.time.todayAt', { time })
      if (days === 1) return t('integrations.time.yesterdayAt', { time })
      return date(iso)
    }

    const ago = (iso) => {
      const minutes = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60_000))
      if (minutes < 1) return t('integrations.time.now')
      if (minutes < 60) return t('integrations.time.minutes', { count: minutes })
      return when(iso)
    }

    const event = (id) => t(`integrations.events.${id}.title`)

    return { when, date: (iso) => date(iso), ago, event }
  }, [date, locale, t])
}

export function useDeliveryText() {
  const { t } = useTranslation()
  const text = useIntegrationText()
  return useMemo(() => {
    const result = (delivery) => t(`integrations.deliveries.code.${delivery.status}`, { defaultValue: String(delivery.status) })
    const extra = (delivery) =>
      delivery.status < 400 ? t('integrations.deliveries.ms', { count: delivery.ms }) : t('integrations.deliveries.attempts', { count: delivery.attempts })
    return { ...text, result, extra }
  }, [t, text])
}
