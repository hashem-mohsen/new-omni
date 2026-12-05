// =============================================================
// <NotificationsSection /> – Figma "Settings — Notifications"
//   table (radius 12): Event · In-app · Browser · Email
//   group rows: CONVERSATIONS · TASKS · CAMPAIGNS & CHANNELS
//   event: title + hint · toggles 36 × 20 (shared <Switch />)
//   grey row: "Pause browser and email notifications outside working hours" (S-19)
// Saved with the header button / unsaved bar (S-20).
// =============================================================
import { useTranslation } from 'react-i18next'
import Switch from '@/shared/components/Switch/Switch'
import { NOTIFICATION_CHANNELS, NOTIFICATION_GROUPS } from '../settings.mock'

function NotificationsSection({ values, onChange }) {
  const { t } = useTranslation()

  const toggle = (event, channel, checked) =>
    onChange((current) => ({ ...current, events: { ...current.events, [event]: { ...current.events[event], [channel]: checked } } }))

  return (
    <>
      <div className="omni-settings-notify" role="table" aria-label={t('settings.notifications.title')}>
        <div className="omni-settings-notify__row omni-settings-notify__head" role="row">
          <span role="columnheader">{t('settings.notifications.event')}</span>
          {NOTIFICATION_CHANNELS.map((channel) => (
            <span key={channel} role="columnheader">
              {t(`settings.notifications.channels.${channel}`)}
            </span>
          ))}
        </div>
        {NOTIFICATION_GROUPS.map((group) => (
          <div key={group.id} role="rowgroup">
            <div className="omni-settings-notify__group" role="row">
              <span role="rowheader">{t(`settings.notifications.groups.${group.id}`)}</span>
            </div>
            {group.events.map((event) => {
              const hint = t(`settings.notifications.events.${event}.text`, { defaultValue: '' })
              return (
                <div key={event} className="omni-settings-notify__row" role="row">
                  <span className="omni-settings__cell" role="rowheader">
                    <span className="omni-settings__cell-title">{t(`settings.notifications.events.${event}.title`)}</span>
                    {hint && <span className="omni-settings__cell-text">{hint}</span>}
                  </span>
                  {NOTIFICATION_CHANNELS.map((channel) => (
                    <span key={channel} role="cell" className="omni-settings-notify__cell">
                      <Switch
                        checked={values.events[event][channel]}
                        onChange={(checked) => toggle(event, channel, checked)}
                        label={<span className="visually-hidden">{`${t(`settings.notifications.events.${event}.title`)} – ${t(`settings.notifications.channels.${channel}`)}`}</span>}
                      />
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="omni-settings-pause">
        <span className="omni-settings__cell">
          <span className="omni-settings__cell-title">{t('settings.notifications.pause')}</span>
          <span className="omni-settings__cell-text">{t('settings.notifications.pauseText')}</span>
        </span>
        <Switch
          checked={values.pauseOutsideHours}
          onChange={(checked) => onChange({ pauseOutsideHours: checked })}
          label={<span className="visually-hidden">{t('settings.notifications.pause')}</span>}
        />
      </div>
    </>
  )
}

export default NotificationsSection
