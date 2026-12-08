// =============================================================
// useContactText – contact texts that depend on the language
//   const { lastSeen, day, dayTime, channelLabel, subtitle } = useContactText(channelAccounts)
//   lastSeen(iso)   → "2 min ago" · "1 h ago" · "Yesterday" · "Oct 3, 2026"
//   day(iso)        → "Today" · "Yesterday" · "Oct 3"
//   dayTime(iso)    → "Today, 14:20" · "Oct 3"
//   channelLabel(c) → "WhatsApp · Customer Support"
//   subtitle(c)     → phone, else @handle, else "Messenger user"
// =============================================================
import { useTranslation } from 'react-i18next'
import { useFormat } from '@/shared/hooks/useFormat'
import { daysAgo, findById, formatPhone } from './contacts.utils'

export function useContactText(channelAccounts) {
  const { t } = useTranslation()
  const { locale, date } = useFormat()

  const shortDate = (iso) => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(iso))
  const clock = (iso) =>
    new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))

  const lastSeen = (iso) => {
    if (!iso) return '—'
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60_000))
    if (minutes < 1) return t('contacts.time.now')
    if (minutes < 60) return t('contacts.time.minutes', { count: minutes })
    const days = daysAgo(iso)
    if (days === 0) return t('contacts.time.hours', { count: Math.round(minutes / 60) })
    if (days === 1) return t('contacts.time.yesterday')
    return date(iso)
  }

  const day = (iso) => {
    const days = daysAgo(iso)
    if (days === 0) return t('contacts.time.today')
    if (days === 1) return t('contacts.time.yesterday')
    return shortDate(iso)
  }

  const dayTime = (iso) => (daysAgo(iso) === 0 ? t('contacts.time.todayAt', { time: clock(iso) }) : shortDate(iso))

  const account = (contact) => findById(channelAccounts, contact.channelAccountId)
  // API contacts carry their platform; mock ones only their account
  const platformOf = (contact) => contact.platform ?? account(contact)?.platform

  const channelLabel = (contact) => {
    const item = account(contact)
    if (item) return `${t(`contacts.platforms.${item.platform}`)} · ${item.name}`
    const platform = platformOf(contact)
    return platform ? t(`contacts.platforms.${platform}`) : ''
  }

  const subtitle = (contact) =>
    formatPhone(contact.phone) ||
    contact.handle ||
    t('contacts.platformUser', { platform: t(`contacts.platforms.${platformOf(contact)}`) })

  return { lastSeen, day, dayTime, clock, platformOf, channelLabel, subtitle }
}
