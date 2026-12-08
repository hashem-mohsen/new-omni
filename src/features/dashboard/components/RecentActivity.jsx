// =============================================================
// Recent Activity list (GAP-DB05)
//   chat      [platform] conversation name       2m     ← its last message
//   resolved  [✓] Conversation resolved          1d     ← who did it
//   reopened  [↺] Conversation reopened
//   other kinds show the API's text. Each item opens its conversation
//   (/inbox?chat=…); "View all activity" → /inbox.
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Panel, { PanelLink } from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { minutesSince } from '@/features/inbox/inbox.utils'

// Kinds with their own icon + translated title
const KINDS = {
  resolved: { icon: 'check', tone: 'green' },
  reopened: { icon: 'clock', tone: 'indigo' },
}

function RecentActivity({ items }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  // 2 → "2m", 72 → "1h", 2900 → "2d"
  const timeAgo = (iso) => {
    const minutes = minutesSince(iso)
    if (minutes < 60) return t('dashboard.time.minutes', { count: minutes })
    if (minutes < 60 * 24) return t('dashboard.time.hours', { count: Math.floor(minutes / 60) })
    return t('dashboard.time.days', { count: Math.floor(minutes / 1440) })
  }

  const content = (item) => {
    if (item.kind === 'chat') return { title: item.name, detail: item.text }
    if (KINDS[item.kind]) return { title: t(`dashboard.activity.types.${item.kind}`), detail: item.name }
    return { title: item.text, detail: item.name }
  }

  return (
    <Panel className="omni-activity" title={t('dashboard.activity.title')}>
      {items.length > 0 ? (
        <ul className="omni-activity__list">
          {items.map((item) => {
            const { title, detail } = content(item)
            const kind = KINDS[item.kind]
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="omni-activity__item"
                  disabled={!item.chatId}
                  onClick={() => navigate(`/inbox?chat=${encodeURIComponent(item.chatId)}`)}
                >
                  {kind ? (
                    <IconTile icon={kind.icon} tone={kind.tone} size={30} iconSize={15} />
                  ) : item.platform ? (
                    <PlatformMark platform={item.platform} size={30} />
                  ) : (
                    <IconTile icon="message-square" tone="blue" size={30} iconSize={15} />
                  )}
                  <span className="omni-activity__text">
                    <bdi className="omni-activity__title">{title}</bdi>
                    {detail && (
                      <bdi className="omni-activity__detail" dir="auto">
                        {detail}
                      </bdi>
                    )}
                  </span>
                  {item.at && <span className="omni-activity__time">{timeAgo(item.at)}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="omni-activity__empty">{t('dashboard.activity.empty')}</p>
      )}

      <PanelLink arrow={false} className="omni-activity__all" onClick={() => navigate('/inbox')}>
        {t('dashboard.activity.viewAll')}
      </PanelLink>
    </Panel>
  )
}

export default RecentActivity
