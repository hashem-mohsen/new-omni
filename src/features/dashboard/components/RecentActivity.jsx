// =============================================================
// Recent Activity list
//   [icon] New WhatsApp conversation            2m
//          From +20 102 458 9137
// Each activity `type` maps to an icon + tone + translated text.
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel, { PanelLink } from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import { useFormat } from '@/shared/hooks/useFormat'

const ACTIVITY_TYPES = {
  newConversation: { icon: 'message-square', tone: 'blue' },
  automationCompleted: { icon: 'zap', tone: 'green' },
  conversationAssigned: { icon: 'user-check', tone: 'indigo' },
  saleCompleted: { icon: 'shopping-bag', tone: 'amber' },
  automationFailed: { icon: 'alert-triangle', tone: 'red' },
}

function RecentActivity({ items }) {
  const { t } = useTranslation()
  const format = useFormat()

  // 2 → "2m", 72 → "1h"
  const timeAgo = (minutes) =>
    minutes < 60
      ? t('dashboard.time.minutes', { count: minutes })
      : t('dashboard.time.hours', { count: Math.floor(minutes / 60) })

  return (
    <Panel className="omni-activity" title={t('dashboard.activity.title')}>
      <ul className="omni-activity__list">
        {items.map((item) => {
          const type = ACTIVITY_TYPES[item.type]
          const params = { ...item.params }
          if (params.amount !== undefined) params.amount = format.currency(params.amount)

          return (
            <li key={item.id} className="omni-activity__item">
              <IconTile icon={type.icon} tone={type.tone} size={30} iconSize={15} />
              <div className="omni-activity__text">
                <span className="omni-activity__title">{t(`dashboard.activity.types.${item.type}.title`)}</span>
                <span className="omni-activity__detail">{t(`dashboard.activity.types.${item.type}.detail`, params)}</span>
              </div>
              <span className="omni-activity__time">{timeAgo(item.minutesAgo)}</span>
            </li>
          )
        })}
      </ul>

      <PanelLink arrow={false} className="omni-activity__all">
        {t('dashboard.activity.viewAll')}
      </PanelLink>
    </Panel>
  )
}

export default RecentActivity
