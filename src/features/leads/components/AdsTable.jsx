// =============================================================
// "Advertisement performance" table (Figma "Lead Sources") – <DataTable />
//   ADVERTISEMENT · PLATFORM · AD ID · CUSTOMERS · CONVERSION SHARE ·
//   LAST CUSTOMER · STATUS · Details / Customers
// "Details" and "Customers" have no action yet (decision L-09).
// =============================================================
import { useTranslation } from 'react-i18next'
import DataTable from '@/shared/components/DataTable/DataTable'
import Pill from '@/shared/components/Pill/Pill'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useFormat } from '@/shared/hooks/useFormat'

// `maxShare` – the best ad's share; its bar is ~85% full, the others relative to it
function AdsTable({ rows, maxShare, empty }) {
  const { t } = useTranslation()
  const { number, percent, locale } = useFormat()

  // "16 Nov 2026" + "14:32" (Figma)
  const day = (iso) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
    )
    return `${parts.day} ${parts.month} ${parts.year}`
  }
  const clock = (iso) => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))

  const columns = [
    {
      key: 'ad',
      header: t('leads.table.ad'),
      width: '22%',
      rowHeader: true,
      render: (row) => (
        <span className="omni-lead-cell__text">
          <bdi className="omni-lead-cell__name">{row.name}</bdi>
          <bdi className="omni-lead-cell__sub">{row.campaign}</bdi>
        </span>
      ),
    },
    {
      key: 'platform',
      header: t('leads.table.platform'),
      width: '12%',
      render: (row) => (
        <span className="omni-lead-cell__platform">
          <PlatformMark platform={row.platform} variant="tile" size={16} />
          {t(`leads.platforms.${row.platform}`)}
        </span>
      ),
    },
    { key: 'id', header: t('leads.table.id'), width: '10%', render: (row) => <span className="omni-lead-cell__id" dir="ltr">{row.id}</span> },
    {
      key: 'customers',
      header: t('leads.table.customers'),
      width: '9%',
      align: 'end',
      render: (row) => <strong className="omni-lead-cell__customers">{number(row.customers)}</strong>,
    },
    {
      key: 'share',
      header: t('leads.table.share'),
      width: '14%',
      render: (row) => (
        <span className="omni-lead-cell__share">
          <span>{percent(row.share)}</span>
          <ProgressBar value={maxShare ? (row.share / maxShare) * 85 : 0} label={t('leads.table.share')} />
        </span>
      ),
    },
    {
      key: 'last',
      header: t('leads.table.last'),
      width: '12%',
      render: (row) => (
        <span className="omni-lead-cell__text">
          <span className="omni-lead-cell__value">{day(row.lastCustomerAt)}</span>
          <span className="omni-lead-cell__sub">{clock(row.lastCustomerAt)}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: t('leads.table.status'),
      width: '10%',
      render: (row) => (
        <Pill tone={row.status === 'active' ? 'green' : 'neutral'} size="sm" dot>
          {t(`leads.status.${row.status}`)}
        </Pill>
      ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('leads.table.actions')}</span>,
      width: '11%',
      render: () => (
        <span className="omni-lead-cell__links">
          <button type="button">{t('leads.table.details')}</button>
          <button type="button">{t('leads.table.customersLink')}</button>
        </span>
      ),
    },
  ]

  return (
    <DataTable label={t('leads.table.title')} columns={columns} rows={rows} rowKey={(row) => row.id} empty={empty} minWidth={960} className="omni-lead-table" />
  )
}

export default AdsTable
