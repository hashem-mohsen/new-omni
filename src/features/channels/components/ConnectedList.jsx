// =============================================================
// <ConnectedList /> – Figma "Channels — Default" · "Connected · 3" card
//   card: radius 16, border, padding 18 20 8 · header "Connected · 3" | "Status checked 2 min ago"
//   red banner per logged-out channel (#FDECEC, radius 10, padding 12 14 – C-08)
//   row: border-top, padding 12 0, gap 14 – logo 36 · name / "WhatsApp · +971…" ·
//        method tag · status pill · Manage (menu) | Reconnect (navy, disconnected)
//   Disconnected row is tinted (#FFF8F7).
// Manage menu (C-06): View details · Rename · Reconnect · Message templates (18,
//   WhatsApp only) | Disconnect (red)
// <ConnectedEmpty /> – Figma "Channels — Empty state" (C-09)
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import { IntegrationsEmpty, Joined } from '@/features/integrations/components/IntegrationsParts'
import { useIntegrationText } from '@/features/integrations/components/useIntegrationText'
import { isConnected, ltr } from '../channels.utils'
import { ChannelLogo, ChannelStatus, MethodTag } from './ChannelParts'

function ChannelRow({ channel, highlighted, onAction }) {
  const { t } = useTranslation()
  const connected = isConnected(channel)
  const whatsapp = channel.platform === 'whatsapp'

  const items = [
    { id: 'details', label: t('channels.menu.details'), onSelect: () => onAction('details', channel) },
    { id: 'rename', label: t('channels.menu.rename'), onSelect: () => onAction('rename', channel) },
    { id: 'reconnect', label: t('channels.menu.reconnect'), onSelect: () => onAction('reconnect', channel) },
    // QR numbers have no message templates (GAP-CH12)
    ...(whatsapp && channel.method !== 'qr' ? [{ id: 'templates', label: t('channels.menu.templates'), meta: String(channel.templates ?? 0), onSelect: () => onAction('templates', channel) }] : []),
    { id: 'disconnect', label: t('channels.menu.disconnect'), danger: true, divider: true, onSelect: () => onAction('disconnect', channel) },
  ]

  return (
    <li className={`omni-ch-row ${connected ? '' : 'is-disconnected'} ${highlighted ? 'is-highlighted' : ''}`}>
      <ChannelLogo platform={channel.platform} />
      <div className="omni-ch-row__text">
        <span className="omni-ch-row__name">
          <bdi>{channel.name}</bdi>
        </span>
        <span className="omni-ch-row__sub">
          <Joined parts={[t(`channels.platforms.${channel.platform}.name`), t(`channels.platforms.${channel.platform}.kind`, { identifier: channel.identifier })]} />
        </span>
      </div>
      <div className="omni-ch-row__meta">
        <MethodTag method={channel.method} />
        <ChannelStatus channel={channel} />
      </div>
      {connected ? (
        <Menu
          className="omni-ch-manage"
          size="lg"
          placement="auto"
          label={t('channels.manageNamed', { name: channel.name })}
          trigger={t('channels.manage')}
          items={items}
        />
      ) : (
        <Button variant="primary" className="omni-ch-row__action" onClick={() => onAction('reconnect', channel)} aria-label={t('channels.reconnectNamed', { name: channel.name })}>
          {t('channels.menu.reconnect')}
        </Button>
      )}
    </li>
  )
}

export function ConnectedEmpty() {
  const { t } = useTranslation()
  return <IntegrationsEmpty icon="channels" title={t('channels.empty.title')} description={t('channels.empty.description')} />
}

function ConnectedList({ channels, checkedAt, highlightId, onAction }) {
  const { t } = useTranslation()
  const text = useIntegrationText()
  const loggedOut = channels.filter((channel) => !isConnected(channel))

  return (
    <section className="omni-ch-connected" aria-labelledby="omni-ch-connected-title">
      <header className="omni-ch-connected__header">
        <h2 id="omni-ch-connected-title">{t('channels.connectedCount', { count: channels.length })}</h2>
        <span className="omni-ch-connected__checked">{t('channels.checked', { time: text.ago(checkedAt) })}</span>
      </header>

      {loggedOut.map((channel) => (
        <p key={channel.id} className="omni-ch-banner" role="alert">
          {t(`channels.attention.${channel.method === 'qr' ? 'qr' : 'other'}`, { name: channel.name, identifier: ltr(channel.identifier) })}
        </p>
      ))}

      <ul className="omni-ch-rows">
        {channels.map((channel) => (
          <ChannelRow key={channel.id} channel={channel} highlighted={channel.id === highlightId} onAction={onAction} />
        ))}
      </ul>
    </section>
  )
}

export default ConnectedList
