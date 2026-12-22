// =============================================================
// Orders table (Figma "Orders — Default" / "— Row actions")
//   Company (avatar, name, ORD-21) · Plan · Amount · Payment method · Status ·
//   Date (day + time) · [View] [⋯ View details / Copy order ID / Delete order]
// Built on the shared <DataTable />; row actions use the shared <Menu />.
// Also exports the small parts the order drawer reuses:
//   <PaymentMethod method="stripe" />  <OrderStatus status="paid" | "pending" />
// =============================================================
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import { useOrderText } from '../useOrderText'

export function PaymentMethod({ method }) {
  const text = useOrderText()
  return (
    <Pill tone="neutral" icon="credit-card" size="sm" className="omni-admin-order__method">
      {text.method(method)}
    </Pill>
  )
}

export function OrderStatus({ status }) {
  const { t } = useTranslation()
  return (
    <Pill tone={status === 'pending' ? 'amber' : 'green'} dot size="sm">
      {t(`admin.orders.status.${status}`)}
    </Pill>
  )
}

function OrderTable({ rows, onView, onCopy, onDelete }) {
  const { t } = useTranslation()
  const text = useOrderText()

  const columns = [
    {
      key: 'company',
      header: t('admin.orders.columns.company'),
      rowHeader: true,
      width: '26%',
      render: (order) => (
        <span className="omni-admin-company">
          <Avatar name={order.company?.name ?? '?'} size={32} />
          <span className="omni-admin-list__text">
            <bdi className={`omni-admin-list__title ${order.company ? '' : 'omni-admin-order__unknown'}`}>{text.company(order)}</bdi>
            <bdi className="omni-admin-list__detail" dir="ltr">
              {order.code}
            </bdi>
          </span>
        </span>
      ),
    },
    { key: 'plan', header: t('admin.orders.columns.plan'), render: (order) => (order.plan ? <bdi>{order.plan.title}</bdi> : '—') },
    {
      key: 'amount',
      header: t('admin.orders.columns.amount'),
      render: (order) => <span className="omni-admin-order__amount">{text.amount(order.amount)}</span>,
    },
    { key: 'method', header: t('admin.orders.columns.method'), render: (order) => <PaymentMethod method={order.method} /> },
    { key: 'status', header: t('admin.orders.columns.status'), render: (order) => <OrderStatus status={order.status} /> },
    {
      key: 'date',
      header: t('admin.orders.columns.date'),
      render: (order) => (
        <span className="omni-admin-list__text">
          <span className="omni-admin-order__date">{text.date(order.createdAt)}</span>
          <span className="omni-admin-list__detail">{text.time(order.createdAt)}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.orders.columns.actions')}</span>,
      align: 'end',
      width: 110,
      render: (order) => (
        <span className="omni-admin-company__actions">
          <Button size="sm" onClick={() => onView(order)}>
            {t('admin.orders.actions.view')}
          </Button>
          <Menu
            label={t('admin.orders.actions.more', { code: order.code })}
            size="lg"
            placement="auto"
            floating
            items={[
              { id: 'view', label: t('admin.orders.actions.details'), icon: 'eye', onSelect: () => onView(order) },
              { id: 'copy', label: t('admin.orders.actions.copy'), icon: 'copy', onSelect: () => onCopy(order) },
              { id: 'delete', label: t('admin.orders.actions.delete'), icon: 'trash', danger: true, divider: true, onSelect: () => onDelete(order) },
            ]}
          />
        </span>
      ),
    },
  ]

  return <DataTable label={t('admin.orders.title')} columns={columns} rows={rows} rowKey={(order) => order.id} minWidth={900} className="omni-admin-companies__table" />
}

export default OrderTable
