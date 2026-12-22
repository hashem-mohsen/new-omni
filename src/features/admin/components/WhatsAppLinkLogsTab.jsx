// =============================================================
// Channels › WhatsApp › Link logs (Figma "Link logs — Default / Delete log / Empty")
//   header: [⤓ Export] (CSV of the rows that match)
//   card: [search email, mobile or message]                    [All time ⌄]
//         Email · Mobile (📞 chip) · Message · Created ("2 years ago") · 🗑
//         "Showing 1–4 of 4 links" · Rows per page [25 ⌄] · pages
// 🗑 → "Delete this link log?" (de_wa_den_link) → toast + reload.
// States: loading (skeleton rows), error (retry), "No links generated yet",
// no results (+ Clear filters). Data: get_wa_gen, filtered in the browser.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import Pagination from '@/shared/components/Pagination/Pagination'
import Panel from '@/shared/components/Panel/Panel'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import { FieldError } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePagination } from '@/shared/hooks/usePagination'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CardEmpty } from './AdminCard'
import WhatsAppFrame from './WhatsAppFrame'
import { deleteLinkLog, getLinkLogs } from '../admin.api'
import { DATE_RANGES, PAGE_SIZE } from '../orders.utils'
import { filterLinkLogs, timeAgo } from '../whatsapp.utils'

function DeleteLinkLogDialog({ log, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteLinkLog({ id: log.id })
      onDeleted(log)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.whatsapp.logs.delete.title')}
      subtitle={t('admin.whatsapp.logs.delete.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.whatsapp.logs.delete.confirm')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

function TableSkeleton() {
  return (
    <div className="omni-admin-companies__skeleton" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="omni-admin-skeleton__person">
          <span>
            <span className="omni-admin-bone omni-admin-bone--name" />
            <span className="omni-admin-bone omni-admin-bone--detail" />
          </span>
        </span>
      ))}
    </div>
  )
}

function WhatsAppLinkLogsTab() {
  const { t } = useTranslation()
  const toast = useToast()
  const { locale, date } = useFormat()
  const { data, loading, error, reload } = useApiData(getLinkLogs)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState('all')
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  const [deleting, setDeleting] = useState(null)

  const logs = data ?? []
  const rows = filterLinkLogs(logs, { query, range })
  const pager = usePagination(rows, pageSize, [query, range, pageSize])
  const filtered = query.trim() !== '' || range !== 'all'

  const exportCsv = () => {
    const header = ['email', 'mobile', 'message', 'created'].map((key) => t(`admin.whatsapp.logs.columns.${key}`))
    downloadFile('whatsapp-links.csv', toCsv([header, ...rows.map((log) => [log.email, log.mobile, log.message, log.createdAt ?? ''])]))
  }

  const afterDelete = () => {
    setDeleting(null)
    reload()
    toast(t('admin.whatsapp.logs.deleted'))
  }

  const columns = [
    { key: 'email', header: t('admin.whatsapp.logs.columns.email'), rowHeader: true, width: '24%', render: (log) => <bdi className="omni-admin-log__email">{log.email || '—'}</bdi> },
    {
      key: 'mobile',
      header: t('admin.whatsapp.logs.columns.mobile'),
      width: '18%',
      render: (log) =>
        log.mobile ? (
          <span className="omni-admin-log__mobile" dir="ltr">
            <Icon name="calls" size={12} />
            {log.mobile}
          </span>
        ) : (
          '—'
        ),
    },
    { key: 'message', header: t('admin.whatsapp.logs.columns.message'), render: (log) => <bdi className="omni-admin-log__message">{log.message || '—'}</bdi> },
    {
      key: 'created',
      header: t('admin.whatsapp.logs.columns.created'),
      width: '16%',
      render: (log) => <span title={log.createdAt ? date(log.createdAt) : undefined}>{timeAgo(log.createdAt, locale)}</span>,
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.whatsapp.logs.columns.actions')}</span>,
      align: 'end',
      width: 56,
      render: (log) => (
        <button type="button" className="omni-admin-log__delete" aria-label={t('admin.whatsapp.logs.delete.label', { email: log.email || log.mobile })} onClick={() => setDeleting(log)}>
          <Icon name="trash" size={16} />
        </button>
      ),
    },
  ]

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.whatsapp.logs.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.whatsapp.logs.loading')}
          </p>
          <TableSkeleton />
        </Panel>
      )
    }

    if (logs.length === 0) {
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <CardEmpty large icon="link" title={t('admin.whatsapp.logs.empty.title')} text={t('admin.whatsapp.logs.empty.text')} />
        </Panel>
      )
    }

    return (
      <Panel className="omni-admin-card omni-admin-companies">
        <div className="omni-admin-companies__toolbar">
          <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.whatsapp.logs.search')} className="omni-admin-companies__search" />
          <Select
            label={t('admin.whatsapp.logs.range')}
            size="sm"
            align="end"
            value={range}
            options={DATE_RANGES.map((id) => ({ value: id, label: t(`admin.orders.filters.ranges.${id}`) }))}
            onChange={setRange}
            className="omni-admin-companies__plan"
          />
        </div>

        {error && <p className="omni-admin-companies__refresh-error">{t('admin.whatsapp.logs.refreshError')}</p>}

        {rows.length === 0 ? (
          <CardEmpty
            large
            icon="search"
            title={query.trim() ? t('admin.whatsapp.logs.noResults.title', { query: query.trim() }) : t('admin.whatsapp.logs.noResults.titleFilters')}
            text={t('admin.whatsapp.logs.noResults.text')}
          >
            {filtered && (
              <Button
                size="sm"
                onClick={() => {
                  setQuery('')
                  setRange('all')
                }}
              >
                {t('admin.orders.noResults.clear')}
              </Button>
            )}
          </CardEmpty>
        ) : (
          <>
            <DataTable label={t('admin.whatsapp.tabs.logs')} columns={columns} rows={pager.rows} rowKey={(log) => log.id} minWidth={760} className="omni-admin-companies__table" />
            <Pagination
              page={pager.page}
              pageCount={pager.pageCount}
              onChange={pager.setPage}
              label={t('admin.whatsapp.logs.pages')}
              summary={t('admin.whatsapp.logs.showing', { from: pager.from, to: pager.to, count: rows.length })}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </Panel>
    )
  }

  return (
    <WhatsAppFrame
      tab="logs"
      busy={loading}
      actions={
        <Button size="lg" icon="download" onClick={exportCsv} disabled={rows.length === 0}>
          {t('admin.orders.export')}
        </Button>
      }
    >
      {content()}
      {deleting && <DeleteLinkLogDialog log={deleting} onDeleted={afterDelete} onClose={() => setDeleting(null)} />}
    </WhatsAppFrame>
  )
}

export default WhatsAppLinkLogsTab
