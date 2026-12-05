// =============================================================
// <PlatformCard /> – one card under "Available channels"
//   Same card as Integrations → Apps (268 wide, radius 16, padding 20, gap 12):
//   tile 44 + logo · "2 connected" (green, when any) · name · description ·
//   WhatsApp method tags (QR code · Embedded Signup · Cloud API – info only, C-19)
//   Add another (outlined, when connected) | Connect (navy) – 38px
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import { WHATSAPP_METHODS } from '../channels.utils'
import { ChannelLogo } from './ChannelParts'

function PlatformCard({ platform, count, onConnect }) {
  const { t } = useTranslation()
  const name = t(`channels.platforms.${platform}.name`)

  return (
    <li className="omni-int-card omni-ch-card">
      <div className="omni-int-card__top">
        <ChannelLogo platform={platform} size={44} logo={22} />
        {count > 0 && (
          <Pill tone="green" dot size="sm" className="omni-int-status">
            {t('channels.connectedPill', { count })}
          </Pill>
        )}
      </div>
      <div className="omni-int-card__text">
        <h3>{name}</h3>
        <p>{t(`channels.platforms.${platform}.description`)}</p>
      </div>
      {platform === 'whatsapp' && (
        <ul className="omni-ch-card__methods" aria-label={t('channels.methodsLabel')}>
          {WHATSAPP_METHODS.map((method) => (
            <li key={method.id} className="omni-ch-tag">
              {t(`channels.methods.${method.id}.short`)}
            </li>
          ))}
        </ul>
      )}
      <Button
        variant={count > 0 ? 'secondary' : 'primary'}
        className="omni-int-card__action"
        onClick={() => onConnect(platform)}
        aria-label={t(count > 0 ? 'channels.addAnotherNamed' : 'channels.connectNamed', { name })}
      >
        {t(count > 0 ? 'channels.addAnother' : 'channels.connect')}
      </Button>
    </li>
  )
}

// "Website widget" – 5th card (Figma update): tile · name · description · "Set up widget" (navy)
export function WidgetCard({ onSetUp }) {
  const { t } = useTranslation()
  return (
    <li className="omni-int-card omni-ch-card">
      <div className="omni-int-card__top">
        <ChannelLogo platform="widget" size={44} logo={22} />
      </div>
      <div className="omni-int-card__text">
        <h3>{t('channels.widget.title')}</h3>
        <p>{t('channels.widget.description')}</p>
      </div>
      <Button variant="primary" className="omni-int-card__action" onClick={onSetUp}>
        {t('channels.widget.setUp')}
      </Button>
    </li>
  )
}

export default PlatformCard
