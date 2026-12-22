// =============================================================
// Parts shared by the channel settings pages (WhatsApp embedded signup,
// Instagram) and the payment gateway cards
//   <CopyField label="Webhook URL" value={url} copiedMessage="Webhook URL copied" hint="…" />
//       read-only value (navy/50, radius 10, 40px) + [⧉ Copy] → "✓ Copied" + toast
//   <SecretToggle visible onToggle disabled />   👁 / 👁̸ button for a secret input
//   <ChannelFrame title subtitle actions busy>   page header (Admin / Channels / <title>)
//   <ChannelStatusCard state="configured" | "incomplete" | "notSetUp" text="…" />
//   <SetupStepsCard steps={['…'] | [{ title, text, link? }]} title? link? />
//       numbered steps; `link` (default "Open Meta for Developers ↗") under the
//       list, `link: null` for none; a step's own `link` sits under that step
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Icon from '@/shared/components/Icon/Icon'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import { useToast } from '@/shared/components/Toast/toastStore'
import { ADMIN_ROUTES } from '../admin.routes'

export const META_DEVELOPERS_URL = 'https://developers.facebook.com/apps'

export function ChannelFrame({ title, subtitle, actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.channels') }, { label: title }]}
        title={title}
        subtitle={subtitle}
        actions={actions}
      />
      {children}
    </div>
  )
}

// External link with the ↗ icon (Setup steps, card headers)
export function ExternalLink({ href, className = '', children }) {
  return (
    <a className={`omni-admin-whatsapp__meta-link ${className}`} href={href} target="_blank" rel="noreferrer">
      {children}
      <Icon name="external-link" size={13} />
    </a>
  )
}

export function CopyField({ label, value, copiedMessage, hint }) {
  const { t } = useTranslation()
  const toast = useToast()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast(copiedMessage)
    } catch {
      toast(t('admin.channels.copyFailed'), { tone: 'danger' })
    }
  }

  return (
    <div className="omni-field">
      <span className="omni-field__label">{label}</span>
      <div className="omni-admin-copy-field">
        <span className="omni-admin-copy-field__value" dir="ltr" title={value}>
          {value || '—'}
        </span>
        <button type="button" className="omni-admin-copy-field__button" aria-label={`${t('admin.channels.copy')} ${label}`} disabled={!value} onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          <span aria-live="polite">{t(copied ? 'admin.channels.copied' : 'admin.channels.copy')}</span>
        </button>
      </div>
      {hint && <p className="omni-field__hint">{hint}</p>}
    </div>
  )
}

export function SecretToggle({ visible, onToggle, disabled = false }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      className="omni-admin-gateway__eye"
      aria-label={t(visible ? 'common.hidePassword' : 'common.showPassword')}
      aria-pressed={visible}
      disabled={disabled}
      onClick={onToggle}
    >
      <Icon name={visible ? 'eye-off' : 'eye'} size={16} />
    </button>
  )
}

const STATUS_TONES = { configured: 'green', incomplete: 'amber', notSetUp: 'neutral' }

export function ChannelStatusCard({ state, text }) {
  const { t } = useTranslation()
  return (
    <Panel className="omni-admin-card omni-admin-whatsapp__status">
      <header className="omni-admin-whatsapp__status-header">
        <h2 className="omni-admin-whatsapp__side-title">{t('admin.channels.status.title')}</h2>
        <Pill tone={STATUS_TONES[state]} dot size="sm">
          {t(`admin.channels.status.${state}`)}
        </Pill>
      </header>
      <p className="omni-admin-whatsapp__side-text">{text}</p>
    </Panel>
  )
}

export function SetupStepsCard({ steps, title, link }) {
  const { t } = useTranslation()
  const footerLink = link === undefined ? { href: META_DEVELOPERS_URL, label: t('admin.channels.steps.openMeta') } : link
  const detailed = steps.some((step) => typeof step === 'object')

  return (
    <Panel className={`omni-admin-card omni-admin-whatsapp__steps ${detailed ? 'is-detailed' : ''}`}>
      <h2 className="omni-admin-whatsapp__side-title">{title ?? t('admin.channels.steps.title')}</h2>
      <ol className="omni-admin-whatsapp__step-list">
        {steps.map((step, index) => {
          const item = typeof step === 'object' ? step : { title: step }
          return (
            <li key={item.title}>
              <span className="omni-admin-whatsapp__step-number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="omni-admin-whatsapp__step-body">
                <span className="omni-admin-whatsapp__step-title">{item.title}</span>
                {item.text && <span className="omni-admin-whatsapp__step-text">{item.text}</span>}
                {item.link && (
                  <ExternalLink href={item.link.href} className="omni-admin-whatsapp__step-link">
                    {item.link.label}
                  </ExternalLink>
                )}
              </span>
            </li>
          )
        })}
      </ol>
      {footerLink && <ExternalLink href={footerLink.href}>{footerLink.label}</ExternalLink>}
    </Panel>
  )
}
