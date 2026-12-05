// =============================================================
// <OrdersDrawer /> – Figma "Settings — Subscription · Orders & invoices"
//   500 wide · "Orders & invoices" · "Growth plan · Nile Retail Group" · ✕
//   rows (radius 10, border #EEF0F5, padding 12 14): ORD-2026-0011 ·
//     "Growth plan · Renewal · Nov 1, 2026" · Paid pill · PDF
//   grey note: "Amounts and payment details are shown on each invoice PDF…"
// PDF is disabled until billing is connected (S-22).
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import { useSession } from '@/shared/session/sessionStore'
import { fromISODate } from '@/shared/utils/date'

function OrdersDrawer({ orders, plan, onClose }) {
  const { t } = useTranslation()
  const titleId = useId()
  const { date } = useFormat()
  const { workspace } = useSession()
  const subtitle = [t('settings.subscription.planName', { plan }), workspace?.name].filter(Boolean).join(' · ')

  return (
    <Drawer labelledBy={titleId} width={500} onClose={onClose} className="omni-settings-drawer">
      <header className="omni-settings-drawer__header">
        <div>
          <h2 id={titleId}>{t('settings.subscription.ordersTitle')}</h2>
          <p>{subtitle}</p>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>
      <div className="omni-settings-drawer__body">
        <ul className="omni-settings-orders">
          {orders.map((order) => (
            <li key={order.id}>
              <span className="omni-settings__cell">
                <bdi className="omni-settings__cell-title" dir="ltr">
                  {order.id}
                </bdi>
                <span className="omni-settings__cell-text">
                  {[t(`settings.subscription.orderTypes.${order.type}`, { plan }), date(fromISODate(order.date))].join(' · ')}
                </span>
              </span>
              <Pill tone="green" dot size="sm">
                {t(`settings.subscription.orderStatus.${order.status}`)}
              </Pill>
              <Button variant="link" disabled title={t('settings.subscription.pdfSoon')}>
                {t('settings.subscription.pdf')}
              </Button>
            </li>
          ))}
        </ul>
        <p className="omni-settings__note">{t('settings.subscription.ordersNote')}</p>
      </div>
    </Drawer>
  )
}

export default OrdersDrawer
