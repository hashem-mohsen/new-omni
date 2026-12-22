// =============================================================
// Order details drawer (Figma "Orders — Order details")
//   Order ORD-21 / company                                           ✕
//   Amount box (navy/50, radius 12, padding 16): SAR 499 · Paid
//   details card (border, radius 12, rows divided by lines):
//     Order ID · Company · Plan ("Premium · 365 days") · Payment method · Date
//   [🗑 Delete order]                                           [Close]
// Pending (Figma "— Pending"): amber "Waiting for payment confirmation"
// notice under the amount box.
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Drawer from '@/shared/components/Drawer/Drawer'
import Notice from '@/shared/components/Notice/Notice'
import { OrderStatus } from './OrderTable'
import { useOrderText } from '../useOrderText'

function OrderDrawer({ order, onDelete, onClose }) {
  const { t } = useTranslation()
  const text = useOrderText()
  const titleId = useId()

  const plan = order.plan ? (order.plan.days ? t('admin.orders.details.planDays', { plan: order.plan.title, count: order.plan.days }) : order.plan.title) : '—'
  const date = order.createdAt ? t('admin.orders.details.dateTime', { date: text.date(order.createdAt), time: text.time(order.createdAt) }) : '—'
  const rows = [
    { id: 'orderId', value: <bdi dir="ltr">{order.code}</bdi> },
    { id: 'company', value: <bdi>{text.company(order)}</bdi> },
    { id: 'plan', value: <bdi>{plan}</bdi> },
    { id: 'method', value: text.method(order.method) },
    { id: 'date', value: date },
  ]

  return (
    <Drawer labelledBy={titleId} width={420} onClose={onClose} className="omni-admin-drawer">
      <div className="omni-admin-drawer__form">
        <header className="omni-admin-drawer__header">
          <div>
            <h2 id={titleId} className="omni-admin-drawer__title">
              {t('admin.orders.details.title', { code: order.code })}
            </h2>
            <p className="omni-admin-drawer__subtitle">
              <bdi>{text.company(order)}</bdi>
            </p>
          </div>
          <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
        </header>

        <div className="omni-admin-drawer__body">
          <div className="omni-admin-order-amount">
            <span className="omni-admin-order-amount__label">{t('admin.orders.details.amount')}</span>
            <span className="omni-admin-order-amount__row">
              <span className="omni-admin-order-amount__value">{text.amount(order.amount)}</span>
              <OrderStatus status={order.status} />
            </span>
          </div>

          {order.status === 'pending' && (
            <Notice tone="warning" icon="alert-circle" className="omni-admin-alert" title={t('admin.orders.pending.title')}>
              {t('admin.orders.pending.text', { method: text.method(order.method) })}
            </Notice>
          )}

          <dl className="omni-admin-order-details">
            {rows.map((row) => (
              <div key={row.id} className="omni-admin-order-details__row">
                <dt>{t(`admin.orders.details.${row.id}`)}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <footer className="omni-admin-drawer__footer omni-admin-order-drawer__footer">
          <Button variant="danger" icon="trash" onClick={onDelete}>
            {t('admin.orders.actions.delete')}
          </Button>
          <Button onClick={onClose}>{t('common.close')}</Button>
        </footer>
      </div>
    </Drawer>
  )
}

export default OrderDrawer
