// =============================================================
// <DeliveryDialog /> – one delivery of a webhook (no Figma, decision I-23)
//   event · time · response code · duration · attempts · endpoint
//   + the JSON body OMNI sent (sample payload in the mock)
// =============================================================
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import { deliveryPayload, displayUrl } from '../integrations.utils'
import { useDeliveryText } from './useIntegrationText'

function DeliveryDialog({ delivery, webhook, onClose }) {
  const { t } = useTranslation()
  const text = useDeliveryText()

  const rows = [
    ['response', text.result(delivery)],
    ['duration', t('integrations.deliveries.ms', { count: delivery.ms })],
    ['attempts', delivery.attempts],
    ['endpoint', displayUrl(webhook.url)],
  ]

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-int-dialog--delivery"
      title={text.event(delivery.event)}
      subtitle={text.when(delivery.at)}
      onClose={onClose}
      footer={<Button onClick={onClose}>{t('common.close')}</Button>}
    >
      <dl className="omni-int-details">
        {rows.map(([key, value]) => (
          <div key={key}>
            <dt>{t(`integrations.deliveries.labels.${key}`)}</dt>
            <dd>
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="omni-field__label">{t('integrations.deliveries.labels.payload')}</p>
        <pre className="omni-int-payload" dir="ltr">
          {deliveryPayload(delivery, webhook)}
        </pre>
      </div>
    </Modal>
  )
}

export default DeliveryDialog
