// =============================================================
// Small pieces shared by the Integrations tabs
//   <Stacked title="Store backend" text="Server-to-server" />   two-line table cell
//   <IntegrationsEmpty icon="lock" title=… description=…>…buttons</IntegrationsEmpty>
//     Figma "Integrations — Webhooks · Empty state": card + grey icon tile
//   <Joined parts={['Today, 14:02', '200 OK', '142 ms']} />  "a · b · c", each part
//     isolated so Latin + Arabic + numbers keep their order in RTL
//   <WebhookStatus webhook={…} />  Active (green) · Disabled (grey) · Failing (red) – I-30
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import { WEBHOOK_TONES, webhookStatus } from '../integrations.utils'

export function Joined({ parts }) {
  return parts.filter(Boolean).map((part, index) => (
    <span key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </span>
  ))
}

export function Stacked({ title, text, ltr }) {
  return (
    <span className="omni-int-cell">
      <bdi className="omni-int-cell__title" dir={ltr ? 'ltr' : undefined}>
        {title}
      </bdi>
      {text && <span className="omni-int-cell__text">{text}</span>}
    </span>
  )
}

export function IntegrationsEmpty({ icon, title, description, children }) {
  return (
    <section className="omni-int-panel omni-int-panel--empty">
      <EmptyState
        className="omni-contacts-empty"
        illustration={
          <span className="omni-contacts-empty__icon omni-int-empty__icon" aria-hidden="true">
            <Icon name={icon} size={18} />
          </span>
        }
        title={title}
        description={description}
      >
        <div className="omni-contacts-empty__actions">{children}</div>
      </EmptyState>
    </section>
  )
}

export function WebhookStatus({ webhook }) {
  const { t } = useTranslation()
  const status = webhookStatus(webhook)
  return (
    <Pill tone={WEBHOOK_TONES[status]} dot size="sm">
      {t(`integrations.webhooks.status.${status}`)}
    </Pill>
  )
}
