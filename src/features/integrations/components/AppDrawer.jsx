// =============================================================
// <AppDrawer /> – Figma "Integrations — Manage Google Sheets (drawer)"
//   500 wide · tile + name + Connected pill · ✕
//   details: Connected account · Connected by "Sara Hassan · Oct 28, 2026" · Last used
//   "Used in 2 flows": rows (#F7F8FA, radius 10, padding 10 12) name ·
//   "Active · Adds a row per quote request" · Open → the flow editor (I-14)
//   amber notice: "Disconnecting stops these 2 flows at the Google Sheets step…"
//   Reconnect (Google, I-12) | Edit settings (SMTP / MySQL / External API, I-11) · Disconnect
// Disconnect has no confirm step – the notice is the warning (I-13).
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import { useAutomation } from '@/features/automation/automationStore'
import { AppStatus, AppTile } from './AppCard'
import { Joined } from './IntegrationsParts'
import { useIntegrationText } from './useIntegrationText'

function detailRows(app, t) {
  const settings = app.settings ?? {}
  switch (app.kind) {
    case 'google':
      return [['account', app.account]]
    case 'smtp':
      return [
        ['server', `${settings.host}:${settings.port}`],
        ['sender', settings.fromEmail ? `${settings.fromName} <${settings.fromEmail}>`.trim() : settings.username],
      ]
    case 'mysql':
      return [
        ['server', `${settings.host}:${settings.port}`],
        ['database', settings.database],
      ]
    default:
      return [
        ['connectionName', settings.name],
        ['baseUrl', settings.baseUrl],
        ['auth', t(`integrations.options.auth.${settings.auth}`)],
      ]
  }
}

function AppDrawer({ app, onReconnect, onEdit, onDisconnect, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const titleId = useId()
  const text = useIntegrationText()
  const { flows: allFlows } = useAutomation()
  const [busy, setBusy] = useState(false)

  const flows = app.flows.map((item) => ({ ...item, flow: allFlows.find((flow) => flow.id === item.id) })).filter((item) => item.flow)
  const rows = [
    ...detailRows(app, t),
    ['connectedBy', <Joined key="by" parts={[app.connectedBy, text.date(app.connectedAt)]} />],
    ['lastUsed', text.when(app.lastUsedAt)],
  ]

  const disconnect = async () => {
    setBusy(true)
    try {
      await onDisconnect(app)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Drawer labelledBy={titleId} width={500} onClose={onClose} className="omni-int-drawer">
      <header className="omni-int-drawer__header">
        <AppTile app={app} size={40} />
        <div className="omni-int-drawer__heading">
          <h2 id={titleId} dir="ltr">
            {app.name}
          </h2>
          <AppStatus connected />
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-int-drawer__body">
        <dl className="omni-int-details">
          {rows.map(([key, value]) => (
            <div key={key}>
              <dt>{t(`integrations.drawer.${key}`)}</dt>
              <dd>{typeof value === 'string' ? <bdi>{value}</bdi> : value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby={`${titleId}-flows`}>
          <h3 id={`${titleId}-flows`}>{flows.length ? t('integrations.drawer.usedIn', { count: flows.length }) : t('integrations.drawer.notUsed')}</h3>
          {flows.length > 0 && (
            <ul className="omni-int-list">
              {flows.map(({ flow, note }) => (
                <li key={flow.id} className="omni-int-row">
                  <div className="omni-int-row__text">
                    <bdi>{flow.name}</bdi>
                    <span>
                      <Joined parts={[t(`automation.status.${flow.status}`), t(`integrations.flowNotes.${note}`)]} />
                    </span>
                  </div>
                  <Button variant="link" onClick={() => navigate(`/automation/flows/${flow.id}`)} aria-label={t('integrations.drawer.openNamed', { name: flow.name })}>
                    {t('integrations.drawer.open')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {flows.length > 0 && (
          <Notice tone="warning" className="omni-int-alert">
            {t('integrations.drawer.disconnectWarning', { count: flows.length, name: app.name })}
          </Notice>
        )}

        <div className="omni-int-drawer__actions">
          {app.kind === 'google' ? (
            <Button onClick={() => onReconnect(app)}>{t('integrations.drawer.reconnect')}</Button>
          ) : (
            <Button onClick={() => onEdit(app)}>{t('integrations.drawer.editSettings')}</Button>
          )}
          <Button variant="destructive" loading={busy} onClick={disconnect}>
            {t('integrations.drawer.disconnect')}
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

export default AppDrawer
