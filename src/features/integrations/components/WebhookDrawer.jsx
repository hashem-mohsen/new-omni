// =============================================================
// <WebhookDrawer /> – Figma "Integrations — Webhook details & delivery log"
//   540 wide · status pill · "api.nileretail.com/omni/events" · events · ✕
//   Send test event (navy, 36px) · Edit · Disable | Enable (I-25)
//   "Recent deliveries": rows (radius 10, border, padding 10 12, gap 10)
//     ● Form submitted · "Today, 14:02 · 200 OK · 142 ms" · View (I-23)
//     ● failed row (red tint): "… · 500 Server error · 3 attempts" · Retry (I-24)
//   amber notice: "Failed deliveries are retried automatically…"
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import { displayUrl, isDelivered } from '../integrations.utils'
import { Joined, WebhookStatus } from './IntegrationsParts'
import { useDeliveryText } from './useIntegrationText'

function WebhookDrawer({ webhook, onSendTest, onEdit, onToggle, onRetry, onView, onClose }) {
  const { t } = useTranslation()
  const titleId = useId()
  const text = useDeliveryText()
  // which action is running: 'test' | 'toggle' | a delivery id (retry)
  const [busy, setBusy] = useState(null)

  const run = (key, action) => async () => {
    setBusy(key)
    try {
      await action()
    } finally {
      setBusy(null)
    }
  }

  return (
    <Drawer labelledBy={titleId} width={540} onClose={onClose} className="omni-int-drawer">
      <header className="omni-int-drawer__header omni-int-drawer__header--webhook">
        <div className="omni-int-drawer__heading">
          <WebhookStatus webhook={webhook} />
          <h2 id={titleId} dir="ltr">
            {displayUrl(webhook.url)}
          </h2>
          <p>
            <Joined parts={webhook.events.map(text.event)} />
          </p>
          <div className="omni-int-drawer__buttons">
            <Button variant="primary" loading={busy === 'test'} disabled={!webhook.enabled} onClick={run('test', () => onSendTest(webhook))}>
              {t('integrations.webhooks.sendTest')}
            </Button>
            <Button onClick={() => onEdit(webhook)}>{t('integrations.webhooks.edit')}</Button>
            <Button loading={busy === 'toggle'} onClick={run('toggle', () => onToggle(webhook))}>
              {t(webhook.enabled ? 'integrations.webhooks.disable' : 'integrations.webhooks.enable')}
            </Button>
          </div>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-int-drawer__body">
        <section aria-labelledby={`${titleId}-log`}>
          <h3 id={`${titleId}-log`}>{t('integrations.webhooks.recent')}</h3>
          {webhook.deliveries.length ? (
            <ul className="omni-int-list">
              {webhook.deliveries.map((delivery) => {
                const ok = isDelivered(delivery)
                return (
                  <li key={delivery.id} className={`omni-int-delivery ${ok ? '' : 'is-failed'}`}>
                    <span className={`omni-int-delivery__dot ${ok ? 'is-ok' : 'is-failed'}`} aria-hidden="true" />
                    <div className="omni-int-row__text">
                      <strong>{text.event(delivery.event)}</strong>
                      <span>
                        <Joined parts={[text.when(delivery.at), text.result(delivery), text.extra(delivery)]} />
                      </span>
                    </div>
                    {ok ? (
                      <Button variant="link" onClick={() => onView(delivery)}>
                        {t('integrations.webhooks.view')}
                      </Button>
                    ) : (
                      <Button variant="link" loading={busy === delivery.id} onClick={run(delivery.id, () => onRetry(webhook, delivery))}>
                        {t('integrations.webhooks.retry')}
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="omni-int-empty-text">{t('integrations.webhooks.noDeliveries')}</p>
          )}
        </section>

        <Notice tone="warning" className="omni-int-alert">
          {t('integrations.webhooks.retryNote')}
        </Notice>
      </div>
    </Drawer>
  )
}

export default WebhookDrawer
