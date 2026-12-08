// =============================================================
// <ChannelDrawer /> – Figma "Channels — Channel details (drawer)"
//   header: logo · name · Connected pill · ✕
//           Assign agents (navy → /agents, C-05) · Rename · Reconnect
//   details (rows: border-bottom #EEF0F5, padding-bottom 10, gap 12):
//     WhatsApp: Phone number · Connection method · WhatsApp Business account ·
//               Connected "Oct 3, 2026 · by Sara Hassan" · Agents handling it ·
//               Message templates "18 approved" · Open conversations
//     Others (C-20): Account · Connection method · Connected · Agents · Open conversations
//   amber notice "Disconnecting stops new messages…" · "Disconnect channel" (red link → confirm)
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useFormat } from '@/shared/hooks/useFormat'
import { Joined } from '@/features/integrations/components/IntegrationsParts'
import { useIntegrationText } from '@/features/integrations/components/useIntegrationText'
import { agentsSummary } from '../channels.utils'
import { ChannelStatus } from './ChannelParts'

function ChannelDrawer({ channel, onRename, onReconnect, onDisconnect, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const titleId = useId()
  const text = useIntegrationText()
  const { number } = useFormat()
  const whatsapp = channel.platform === 'whatsapp'

  const rows = [
    whatsapp ? ['phone', channel.identifier, true] : ['account', channel.identifier, true],
    ['method', t(`channels.methods.${channel.method}.tag`)],
    whatsapp && channel.businessAccount && ['businessAccount', channel.businessAccount],
    // Not in the API for listed accounts – shown only when known (GAP-CH10/11)
    channel.connectedAt && ['connected', <Joined key="on" parts={[text.date(channel.connectedAt), t('channels.drawer.by', { name: channel.connectedBy })]} />],
    ['agents', agentsSummary(channel.agents) ?? t('channels.drawer.noAgents')],
    // QR numbers have no message templates (GAP-CH12)
    whatsapp && channel.method !== 'qr' && ['templates', t('channels.drawer.approved', { count: channel.templates ?? 0, value: number(channel.templates ?? 0) })],
    channel.openConversations !== undefined && ['conversations', number(channel.openConversations)],
  ].filter(Boolean)

  return (
    <Drawer labelledBy={titleId} width={500} onClose={onClose} className="omni-int-drawer omni-ch-drawer">
      <header className="omni-int-drawer__header omni-int-drawer__header--webhook">
        <PlatformMark platform={channel.platform} variant="social" size={28} />
        <div className="omni-int-drawer__heading">
          <h2 id={titleId}>
            <bdi>{channel.name}</bdi>
          </h2>
          <ChannelStatus channel={channel} />
          <div className="omni-int-drawer__buttons">
            <Button variant="primary" onClick={() => navigate('/agents')}>
              {t('channels.assignAgents')}
            </Button>
            <Button onClick={() => onRename(channel)}>{t('channels.menu.rename')}</Button>
            <Button onClick={() => onReconnect(channel)}>{t('channels.menu.reconnect')}</Button>
          </div>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-int-drawer__body">
        <dl className="omni-int-details omni-ch-details">
          {rows.map(([key, value, ltr]) => (
            <div key={key}>
              <dt>{t(`channels.drawer.${key}`)}</dt>
              <dd>{typeof value === 'string' ? <bdi dir={ltr ? 'ltr' : undefined}>{value}</bdi> : value}</dd>
            </div>
          ))}
        </dl>

        <Notice tone="warning" className="omni-int-alert omni-ch-notice">
          {t(`channels.drawer.warning.${whatsapp ? 'number' : 'account'}`)}
        </Notice>

        <button type="button" className="omni-ch-danger-link" onClick={() => onDisconnect(channel)}>
          {t('channels.drawer.disconnect')}
        </button>
      </div>
    </Drawer>
  )
}

export default ChannelDrawer
