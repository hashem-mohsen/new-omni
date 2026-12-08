// =============================================================
// Connected Channels strip
//   [W] WhatsApp   5,842        | [T] Telegram  3,168 | …
//       ● Connected  conversations
// "Manage channels" → /channels
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Panel, { PanelLink } from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import { useFormat } from '@/shared/hooks/useFormat'

function ConnectedChannels({ channels }) {
  const { t } = useTranslation()
  const format = useFormat()
  const navigate = useNavigate()

  return (
    <Panel
      title={t('dashboard.channels.title')}
      action={<PanelLink onClick={() => navigate('/channels')}>{t('dashboard.channels.manage')}</PanelLink>}
    >
      <ul className="omni-channels">
        {channels.map((channel) => (
          <li key={channel.id} className="omni-channels__item">
            <IconTile letter={channel.letter} tone={channel.tone} size={34} />
            <div className="omni-channels__info">
              <span className="omni-channels__name">{t(`dashboard.channels.names.${channel.id}`)}</span>
              <span className={`omni-channels__status ${channel.connected ? 'is-on' : ''}`}>
                {t(channel.connected ? 'dashboard.channels.connected' : 'dashboard.channels.disconnected')}
              </span>
            </div>
            <div className="omni-channels__count">
              <span className="omni-channels__number">{format.number(channel.conversations)}</span>
              <span className="omni-channels__unit">{t('dashboard.channels.conversations')}</span>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default ConnectedChannels
