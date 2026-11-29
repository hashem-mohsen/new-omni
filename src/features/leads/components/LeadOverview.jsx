// =============================================================
// Lead Sources – top of the page (Figma "Lead Sources")
//   <LeadKpis />     4 cards: Total Ad Leads · Total Advertisements ·
//                    Active Platforms · Best Performing Ad
//   <LeadSources />  "Advertising sources" – one tile per platform:
//                    tile icon · name · change % / customers · share % / bar /
//                    advertisement count
// =============================================================
import { useTranslation } from 'react-i18next'
import Panel from '@/shared/components/Panel/Panel'
import IconTile from '@/shared/components/IconTile/IconTile'
import Icon from '@/shared/components/Icon/Icon'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useFormat } from '@/shared/hooks/useFormat'

const signed = (format, value) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${format(Math.abs(value))}`

function Kpi({ icon, tone = 'accent', label, value, valueClass = '', sub, badge, badgeTone = 'up' }) {
  return (
    <Panel as="article" className="omni-lead-kpi">
      <div className="omni-lead-kpi__top">
        <IconTile icon={icon} tone={tone} size={26} iconSize={14} />
        {badge && <span className={`omni-lead-kpi__badge is-${badgeTone}`}>{badge}</span>}
      </div>
      <h2 className="omni-lead-kpi__label">{label}</h2>
      <p className={`omni-lead-kpi__value ${valueClass}`}>{value}</p>
      <p className="omni-lead-kpi__sub">{sub}</p>
    </Panel>
  )
}

export function LeadKpis({ kpis }) {
  const { t } = useTranslation()
  const { number, percent } = useFormat()

  return (
    <section className="omni-lead-kpis" aria-label={t('leads.kpis.label')}>
      <Kpi
        icon="users"
        label={t('leads.kpis.leads')}
        value={number(kpis.leads)}
        badge={
          <>
            <Icon name={kpis.leadsDelta >= 0 ? 'arrow-up' : 'arrow-down'} size={11} />
            {percent(Math.abs(kpis.leadsDelta))}
          </>
        }
        badgeTone={kpis.leadsDelta >= 0 ? 'up' : 'down'}
        sub={t('leads.kpis.previous', { value: number(kpis.previousLeads) })}
      />
      <Kpi
        icon="megaphone"
        label={t('leads.kpis.ads')}
        value={number(kpis.ads)}
        badge={signed(number, kpis.adsDelta)}
        badgeTone="neutral"
        sub={t('leads.kpis.adsSplit', { active: number(kpis.activeAds), paused: number(kpis.pausedAds) })}
      />
      <Kpi
        icon="layers"
        label={t('leads.kpis.platforms')}
        value={number(kpis.platforms)}
        badge={t('leads.kpis.healthy')}
        sub={t('leads.kpis.platformsSub')}
      />
      <Kpi
        icon="trophy"
        tone="amber"
        label={t('leads.kpis.best')}
        value={kpis.bestAd ? <bdi>{kpis.bestAd.name}</bdi> : '—'}
        valueClass="is-text"
        badge={kpis.bestAd && t('leads.kpis.top', { value: percent(kpis.bestAd.share) })}
        sub={kpis.bestAd ? t('leads.kpis.bestSub', { value: number(kpis.bestAd.customers) }) : ''}
      />
    </section>
  )
}

export function LeadSources({ sources, total }) {
  const { t } = useTranslation()
  const { number, percent } = useFormat()
  // Bars are relative to the biggest source (Figma: Instagram ~85% full)
  const maxShare = Math.max(0, ...sources.map((source) => source.share))

  return (
    <Panel className="omni-lead-sources" aria-labelledby="lead-sources-title">
      <header className="omni-lead-sources__header">
        <div>
          <h2 id="lead-sources-title">{t('leads.sources.title')}</h2>
          <p>{t('leads.sources.subtitle')}</p>
        </div>
        <p className="omni-lead-sources__total">
          {t('leads.sources.total')} <strong>{number(total)}</strong>
        </p>
      </header>

      <ul className="omni-lead-sources__list">
        {sources.map((source) => (
          <li key={source.platform} className="omni-lead-source">
            <div className="omni-lead-source__top">
              <span className="omni-lead-source__name">
                <PlatformMark platform={source.platform} variant="tile" size={18} />
                {t(`leads.platforms.${source.platform}`)}
              </span>
              <span className={`omni-lead-source__delta ${source.delta < 0 ? 'is-down' : ''}`} dir="ltr">
                {signed((value) => percent(value), source.delta)}
              </span>
            </div>
            <div className="omni-lead-source__numbers">
              <strong>{number(source.customers)}</strong>
              <span>{percent(source.share, 0)}</span>
            </div>
            <ProgressBar
              value={maxShare ? (source.share / maxShare) * 85 : 0}
              color={`var(--omni-lead-bar-${source.platform})`}
              label={t('leads.sources.shareOf', { platform: t(`leads.platforms.${source.platform}`), value: percent(source.share, 0) })}
            />
            <span className="omni-lead-source__ads">{t('leads.sources.ads', { count: source.ads, value: number(source.ads) })}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
