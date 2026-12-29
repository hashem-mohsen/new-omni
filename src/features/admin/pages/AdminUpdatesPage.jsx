// =============================================================
// Admin Settings › Updates – /admin/settings/updates
// (Figma "Settings · Updates — Update available / Up to date / Confirm update")
//   <TopBar /> Admin / Settings / Updates
//   [🛡 Current version 6.1.0]   [☁ Latest version 6.2.0]
//   amber "Version 6.2.0 is available" + [Update now]  |  green "You're up to date"
//   What's new – every version (newest first, the latest open); 6 shown, then
//   "Show older versions" (GAP-U04). Latest / Installed badges (GAP-U06).
// The installed version is PLATFORM_VERSION (app.config, GAP-U01): an update
// is offered when the latest is newer and update_to_be_shown says show.
// Update now → confirm → the vendor's update site in a new tab (GAP-U02) –
// so there is no in-page progress or failure state.
// Data: update_to_be_shown + check_update_whatscrm.
// States: loading (skeleton), error (retry).
// =============================================================
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import IconTile from '@/shared/components/IconTile/IconTile'
import Modal from '@/shared/components/Modal/Modal'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import { useApiData } from '@/shared/hooks/useApiData'
import { PLATFORM_UPDATE_URL, PLATFORM_VERSION } from '@/config/app.config'
import { useExpiryDate } from '../useExpiryDate'
import { VISIBLE_VERSIONS, changeLines, compareVersions, parseChangelogDate } from '../updates.utils'
import { ADMIN_ROUTES } from '../admin.routes'
import { getUpdates } from '../admin.api'

function VersionCard({ icon, tone, label, version }) {
  return (
    <Panel className="omni-admin-card omni-admin-updates__version">
      <IconTile icon={icon} size={40} iconSize={18} tone={tone} className={tone ? 'omni-admin-updates__tile' : 'omni-admin-soft-tile'} />
      <span className="omni-admin-updates__version-text">
        <span className="omni-admin-plan-form__subtitle">{label}</span>
        <strong className="omni-admin-updates__number">{version || '—'}</strong>
      </span>
    </Panel>
  )
}

const Text = ({ parts }) => parts.map((part, index) => (part.bold ? <strong key={index}>{part.text}</strong> : <Fragment key={index}>{part.text}</Fragment>))

function ChangelogEntry({ entry, latest, installed, open, onToggle }) {
  const { t } = useTranslation()
  const day = useExpiryDate()
  const time = parseChangelogDate(entry.date)
  const panelId = `omni-admin-version-${entry.version.replace(/\W/g, '-')}`

  return (
    <li className="omni-admin-updates__entry">
      <button type="button" className="omni-admin-updates__summary" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        <strong>{t('admin.updates.version', { version: entry.version })}</strong>
        {latest && (
          <Pill size="sm" tone="amber" className="omni-admin-updates__badge">
            {t('admin.updates.latest')}
          </Pill>
        )}
        {installed && (
          <Pill size="sm" className="omni-admin-updates__badge omni-admin-updates__badge--installed">
            {t('admin.updates.installed')}
          </Pill>
        )}
        <span className="omni-admin-themes__muted">{time ? day(time) : entry.date}</span>
        <Icon name="chevron-down" size={16} className={`omni-admin-updates__chevron ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <ul id={panelId} className="omni-admin-updates__changes">
          {changeLines(entry.changes).map((line, index) =>
            line.kind === 'heading' ? (
              <li key={index} className="omni-admin-updates__heading">
                <Text parts={line.parts} />
              </li>
            ) : (
              <li key={index}>
                <Icon name="check" size={14} />
                <span>
                  <Text parts={line.parts} />
                </span>
              </li>
            ),
          )}
        </ul>
      )}
    </li>
  )
}

function ConfirmUpdateDialog({ version, onClose }) {
  const { t } = useTranslation()
  const open = () => {
    window.open(PLATFORM_UPDATE_URL, '_blank', 'noopener,noreferrer')
    onClose()
  }
  return (
    <Modal
      size="sm"
      variant="plain"
      icon="cloud-download"
      title={t('admin.updates.confirm.title', { version })}
      subtitle={t('admin.updates.confirm.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" iconEnd="external-link" onClick={open}>
            {t('admin.updates.updateNow')}
          </Button>
        </>
      }
    />
  )
}

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

function AdminUpdatesPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getUpdates)
  const [openVersions, setOpenVersions] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const header = (
    <TopBar
      home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
      showPlan={false}
      breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.updates') }]}
      title={t('admin.updates.title')}
      subtitle={t('admin.updates.subtitle')}
    />
  )

  if (!data) {
    return (
      <div className="omni-admin-overview" aria-busy={!error || undefined}>
        {header}
        {error ? (
          <EmptyState icon="alert-triangle" title={t('admin.updates.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        ) : (
          <>
            <p className="visually-hidden" role="status">
              {t('admin.updates.loading')}
            </p>
            <div className="omni-admin-updates__versions" aria-hidden="true">
              {[0, 1].map((index) => (
                <Panel key={index} className="omni-admin-card omni-admin-updates__version">
                  <Bone className="omni-admin-bone--avatar" />
                  <span>
                    <Bone className="omni-admin-bone--name" />
                    <Bone className="omni-admin-bone--detail" />
                  </span>
                </Panel>
              ))}
            </div>
            <Panel className="omni-admin-card" aria-hidden="true">
              <Bone className="omni-admin-bone--chart" />
            </Panel>
          </>
        )}
      </div>
    )
  }

  const latest = data.latest || data.changelogs[0]?.version || ''
  const available = data.show && Boolean(latest) && compareVersions(latest, PLATFORM_VERSION) > 0
  const current = available ? PLATFORM_VERSION : latest || PLATFORM_VERSION
  // The latest version starts open
  const opened = openVersions ?? new Set(latest ? [latest] : [])
  const entries = showAll ? data.changelogs : data.changelogs.slice(0, VISIBLE_VERSIONS)

  const toggle = (version) => {
    const next = new Set(opened)
    if (next.has(version)) next.delete(version)
    else next.add(version)
    setOpenVersions(next)
  }

  return (
    <div className="omni-admin-overview">
      {header}

      <div className="omni-admin-updates__versions">
        <VersionCard icon="shield" label={t('admin.updates.current')} version={current} />
        <VersionCard icon="cloud-download" tone={available ? 'amber' : undefined} label={t('admin.updates.latestVersion')} version={latest} />
      </div>

      {available ? (
        <Notice
          tone="warning"
          icon="alert-circle"
          title={t('admin.updates.available.title', { version: latest })}
          className="omni-admin-alert omni-admin-updates__notice"
          action={
            <Button variant="primary" size="lg" icon="cloud-download" onClick={() => setConfirming(true)}>
              {t('admin.updates.updateNow')}
            </Button>
          }
        >
          {t('admin.updates.available.text')}
        </Notice>
      ) : (
        <Notice tone="success" icon="check-circle" title={t('admin.updates.upToDate.title')} className="omni-admin-alert omni-admin-updates__notice">
          {t('admin.updates.upToDate.text', { version: current })}
        </Notice>
      )}

      <Panel className="omni-admin-card omni-admin-updates__card">
        <h2 className="omni-admin-plan-form__title">{t('admin.updates.whatsNew')}</h2>
        {data.changelogs.length ? (
          <ul className="omni-admin-updates__list">
            {entries.map((entry) => (
              <ChangelogEntry
                key={entry.version}
                entry={entry}
                latest={entry.version === latest}
                installed={compareVersions(entry.version, current) === 0}
                open={opened.has(entry.version)}
                onToggle={() => toggle(entry.version)}
              />
            ))}
          </ul>
        ) : (
          <p className="omni-admin-themes__muted">{t('admin.updates.noChangelog')}</p>
        )}
        {data.changelogs.length > VISIBLE_VERSIONS && (
          <Button size="sm" variant="ghost" iconEnd="chevron-down" className={`omni-admin-updates__more ${showAll ? 'is-open' : ''}`} onClick={() => setShowAll((value) => !value)}>
            {t(showAll ? 'admin.updates.showFewer' : 'admin.updates.showOlder')}
          </Button>
        )}
      </Panel>

      {confirming && <ConfirmUpdateDialog version={latest} onClose={() => setConfirming(false)} />}
    </div>
  )
}

export default AdminUpdatesPage
