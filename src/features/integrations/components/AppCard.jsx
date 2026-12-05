// =============================================================
// <AppCard /> – one app on the Apps tab (Figma "Integrations — Apps")
//   268 wide (grid cell), radius 16, border, padding 20, gap 12
//   tile 44 (#F5F7FC, radius 10) · status pill (Connected green / Not connected grey)
//   name · description · Manage (outlined) | Connect (navy)  – 38px, radius 10
// highlighted → navy border on the card just connected (decision I-09)
// <AppTile /> – the 44px tile: Google logo, or "@" / "SQL" / "{ }" as text (I-27)
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import googleLogo from '@/assets/images/auth/google.svg'

const TILE_TEXT = { smtp: '@', mysql: 'SQL', externalApi: '{ }' }

export function AppTile({ app, size = 44 }) {
  return (
    <span className="omni-int-tile" style={{ '--omni-int-tile': `${size}px` }} aria-hidden="true">
      {app.kind === 'google' ? <img src={googleLogo} alt="" width={size / 2} height={size / 2} /> : <span dir="ltr">{TILE_TEXT[app.kind]}</span>}
    </span>
  )
}

export function AppStatus({ connected }) {
  const { t } = useTranslation()
  return (
    <Pill tone={connected ? 'green' : 'neutral'} dot size="sm" className="omni-int-status">
      {t(connected ? 'integrations.status.connected' : 'integrations.status.disconnected')}
    </Pill>
  )
}

function AppCard({ app, highlighted, onConnect, onManage }) {
  const { t } = useTranslation()
  const connected = app.status === 'connected'

  return (
    <li className={`omni-int-card ${highlighted ? 'is-highlighted' : ''}`}>
      <div className="omni-int-card__top">
        <AppTile app={app} />
        <AppStatus connected={connected} />
      </div>
      <div className="omni-int-card__text">
        <h3 dir="ltr">{app.name}</h3>
        <p>{t(`integrations.apps.${app.id}.description`)}</p>
      </div>
      {connected ? (
        <Button className="omni-int-card__action" onClick={() => onManage(app)} aria-label={t('integrations.manageNamed', { name: app.name })}>
          {t('integrations.manage')}
        </Button>
      ) : (
        <Button variant="primary" className="omni-int-card__action" onClick={() => onConnect(app)} aria-label={t('integrations.connectNamed', { name: app.name })}>
          {t('integrations.connect')}
        </Button>
      )}
    </li>
  )
}

export default AppCard
