// =============================================================
// Small pieces shared by the Channels screens
//   <ChannelLogo platform="whatsapp" />    36px tile (#F5F7FC, radius 10) + brand logo
//   <ChannelStatus channel={…} />          Connected (green) · Disconnected (red)
//   <MethodTag method="qr" />              grey tag "QR code" / "Meta Embedded Signup"
//   <DialogTitle platform title subtitle /> logo + title + small grey line (dialogs)
//   <NumberedSteps items={[…]} />          1 · 2 · 3 list (22px circles, #E7EBF6)
//   <QrArt seed expired />                 decorative QR picture (C-12)
// =============================================================
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { isConnected, qrCells } from '../channels.utils'

// platform="widget" → the website-widget tile (browser window icon)
export function ChannelLogo({ platform, size = 36, logo = 20 }) {
  return (
    <span className="omni-ch-logo" style={{ '--omni-ch-logo': `${size}px` }} aria-hidden="true">
      {platform === 'widget' ? <Icon name="app-window" size={Math.round(logo * 0.9)} /> : <PlatformMark platform={platform} variant="social" size={logo} />}
    </span>
  )
}

export function ChannelStatus({ channel }) {
  const { t } = useTranslation()
  const on = isConnected(channel)
  return (
    <Pill tone={on ? 'green' : 'red'} dot size="sm" className="omni-ch-status">
      {t(on ? 'channels.status.connected' : 'channels.status.disconnected')}
    </Pill>
  )
}

export function MethodTag({ method }) {
  const { t } = useTranslation()
  return <span className="omni-ch-tag">{t(`channels.methods.${method}.tag`)}</span>
}

export function DialogTitle({ platform, title, subtitle }) {
  return (
    <span className="omni-int-dialog__title omni-ch-dialog-title">
      {platform && <PlatformMark platform={platform} variant="social" size={24} />}
      <span>
        {title}
        {subtitle && <small>{subtitle}</small>}
      </span>
    </span>
  )
}

export function NumberedSteps({ items, className = '' }) {
  return (
    <ol className={`omni-ch-steps ${className}`}>
      {items.map((item, index) => (
        <li key={index}>
          <span className="omni-ch-steps__number" aria-hidden="true">
            {index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  )
}

export function QrArt({ seed, expired = false }) {
  const { size, cells } = useMemo(() => qrCells(seed), [seed])
  return (
    <svg className={`omni-ch-qr__art ${expired ? 'is-expired' : ''}`} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  )
}
