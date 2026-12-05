// =============================================================
// <WebhooksTab /> – Figma "Integrations — Webhook added (test delivered)"
//   card (radius 16, padding 16, gap 12): "Webhooks"
//   table: Endpoint (+ "Added just now") · Events "3 events" (+ "New conversation +2") ·
//          Last delivery "Test event · 200 OK" (+ "Just now · 184 ms") ·
//          Status pill (Active / Disabled / Failing – I-30) · Manage → drawer
// No webhooks → Figma "Webhooks · Empty state": Add webhook · View API docs
// (disabled until the docs exist, I-20)
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import { displayUrl } from '../integrations.utils'
import { IntegrationsEmpty, Joined, Stacked, WebhookStatus } from './IntegrationsParts'
import { useDeliveryText } from './useIntegrationText'

function WebhooksTab({ webhooks, highlightId, onAdd, onManage }) {
  const { t } = useTranslation()
  const text = useDeliveryText()

  if (!webhooks.length) {
    return (
      <IntegrationsEmpty icon="integrations" title={t('integrations.webhooks.emptyTitle')} description={t('integrations.webhooks.emptyText')}>
        <Button variant="primary" onClick={onAdd}>
          {t('integrations.webhooks.add')}
        </Button>
        <Button disabled title={t('integrations.webhooks.docsSoon')}>
          {t('integrations.webhooks.docs')}
        </Button>
      </IntegrationsEmpty>
    )
  }

  const columns = [
    {
      key: 'endpoint',
      header: t('integrations.webhooks.endpoint'),
      rowHeader: true,
      width: '30%',
      render: (webhook) => {
        const time = text.ago(webhook.createdAt)
        const added = time === t('integrations.time.now') ? t('integrations.webhooks.addedNow') : t('integrations.webhooks.added', { time })
        return <Stacked title={displayUrl(webhook.url)} ltr text={added} />
      },
    },
    {
      key: 'events',
      header: t('integrations.webhooks.events'),
      width: '20%',
      render: (webhook) => (
        <Stacked
          title={t('integrations.webhooks.eventCount', { count: webhook.events.length })}
          text={
            webhook.events.length > 1
              ? t('integrations.webhooks.eventMore', { name: text.event(webhook.events[0]), count: webhook.events.length - 1 })
              : text.event(webhook.events[0])
          }
        />
      ),
    },
    {
      key: 'lastDelivery',
      header: t('integrations.webhooks.lastDelivery'),
      width: '20%',
      render: (webhook) => {
        const last = webhook.deliveries[0]
        if (!last) return <span className="omni-int-cell__text">{t('integrations.webhooks.noDeliveries')}</span>
        return <Stacked title={<Joined parts={[text.event(last.event), text.result(last)]} />} text={<Joined parts={[text.ago(last.at), text.extra(last)]} />} />
      },
    },
    { key: 'status', header: t('integrations.webhooks.statusLabel'), width: '13%', render: (webhook) => <WebhookStatus webhook={webhook} /> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('integrations.actions')}</span>,
      render: (webhook) => (
        <Button className="omni-int-table-btn" onClick={() => onManage(webhook)} aria-label={t('integrations.manageNamed', { name: displayUrl(webhook.url) })}>
          {t('integrations.manage')}
        </Button>
      ),
    },
  ]

  return (
    <section className="omni-int-panel" aria-labelledby="omni-int-hooks-title">
      <h2 id="omni-int-hooks-title" className="omni-int-panel__title">
        {t('integrations.webhooks.title')}
      </h2>
      <DataTable
        label={t('integrations.webhooks.title')}
        className="omni-int-table"
        columns={columns}
        rows={webhooks}
        rowKey={(webhook) => webhook.id}
        rowClassName={(webhook) => (webhook.id === highlightId ? 'is-highlighted' : '')}
        minWidth={820}
      />
    </section>
  )
}

export default WebhooksTab
