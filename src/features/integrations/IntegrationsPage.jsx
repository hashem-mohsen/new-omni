// =============================================================
// <IntegrationsPage /> – Figma "Integrations" (Apps · API keys · Webhooks)
//   <TopBar /> (Dashboard / Integrations) · header button per tab (I-02):
//     Apps – none · API keys – "+ Create API key" · Webhooks – "+ Add webhook"
//   Tabs (navy when picked, with counts – I-01) kept in ?tab= (I-28)
//   Apps: 7 cards → Connect (Google sign-in / settings form) · Manage (drawer)
//   API keys: table → Create (form → key shown once) · Revoke (confirm)
//   Webhooks: table → Add (form → test event → toast "View log") · Manage (drawer)
// Data: integrations.api.js (mock). After every change the page reloads it.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import AppCard from './components/AppCard'
import AppDrawer from './components/AppDrawer'
import AppSettingsDialog from './components/AppSettingsDialog'
import GoogleConnectDialog from './components/GoogleConnectDialog'
import ApiKeysTab from './components/ApiKeysTab'
import CreateKeyDialog from './components/CreateKeyDialog'
import KeyCreatedDialog from './components/KeyCreatedDialog'
import WebhooksTab from './components/WebhooksTab'
import WebhookDialog from './components/WebhookDialog'
import WebhookDrawer from './components/WebhookDrawer'
import DeliveryDialog from './components/DeliveryDialog'
import { disconnectApp, getIntegrations, retryDelivery, revokeApiKey, sendTestEvent, setWebhookEnabled } from './integrations.api'
import { TABS, displayUrl } from './integrations.utils'
import '@/features/contacts/Contacts.scss'
import './Integrations.scss'

function IntegrationsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'apps'
  const { data, error, reload } = useApiData(getIntegrations)

  // Dialog on top: { type: 'google' | 'settings' | 'createKey' | 'keyCreated' | 'webhook' | 'delivery', … }
  const [dialog, setDialog] = useState(null)
  // Drawer underneath: { type: 'app' | 'webhook', id }
  const [drawer, setDrawer] = useState(null)
  // Row / card that was just added (I-09) – cleared by the next action
  const [highlight, setHighlight] = useState(null)

  const openDialog = (value) => {
    setHighlight(null)
    setDialog(value)
  }
  const openDrawer = (value) => {
    setHighlight(null)
    setDrawer(value)
  }
  const closeDialog = () => setDialog(null)

  const changeTab = (value) => {
    setHighlight(null)
    setParams(value === 'apps' ? {} : { tab: value }, { replace: true })
  }

  const app = drawer?.type === 'app' ? data?.apps.find((item) => item.id === drawer.id) : null
  const webhook = drawer?.type === 'webhook' ? data?.webhooks.find((item) => item.id === drawer.id) : null

  // ---------- Apps ----------
  const connect = (item) => openDialog({ type: item.kind === 'google' ? 'google' : 'settings', app: item })

  const connected = (saved, description) => {
    setDialog(null)
    setDrawer(null)
    setHighlight(saved.id)
    reload()
    toast(t('integrations.toast.connected', { name: saved.name }), {
      tone: 'dark',
      description,
      action: { label: t('integrations.toast.useInFlow'), onClick: () => navigate('/automation/flows') },
    })
  }

  const googleConnected = (saved) => connected(saved, t('integrations.toast.connectedText', { account: saved.account }))

  const settingsSaved = (saved, { editing, testEmail }) => {
    if (!editing) {
      connected(saved, t(`integrations.toast.connectedKind.${saved.kind}`, { email: testEmail }))
      return
    }
    setDialog(null)
    reload()
    toast(t('integrations.toast.settingsSaved', { name: saved.name }))
  }

  const disconnect = async (item) => {
    await disconnectApp(item.id)
    setDrawer(null)
    reload()
    toast(t('integrations.toast.disconnected', { name: item.name }), { tone: 'neutral' })
  }

  // ---------- API keys ----------
  const keyCreated = ({ key, record }) => {
    setDialog({ type: 'keyCreated', key, name: record.name })
    setHighlight(record.id)
    reload()
  }

  const revoke = async (key) => {
    await revokeApiKey(key.id)
    reload()
    toast(t('integrations.toast.revoked', { name: key.name }), { tone: 'neutral' })
  }

  // ---------- Webhooks ----------
  const showDelivered = (item) =>
    toast(t('integrations.toast.delivered'), {
      tone: 'dark',
      description: t('integrations.toast.deliveredText'),
      action: { label: t('integrations.toast.viewLog'), onClick: () => openDrawer({ type: 'webhook', id: item.id }) },
    })

  const webhookSaved = async (saved, { editing }) => {
    setDialog(null)
    reload()
    if (editing) {
      toast(t('integrations.toast.webhookUpdated'))
      return
    }
    setHighlight(saved.id)
    // A new webhook gets a test event right away (I-22)
    await sendTestEvent(saved.id)
    reload()
    showDelivered(saved)
  }

  const sendTest = async (item) => {
    await sendTestEvent(item.id)
    reload()
    toast(t('integrations.toast.delivered'), { tone: 'dark', description: t('integrations.toast.deliveredText') })
  }

  const toggleWebhook = async (item) => {
    await setWebhookEnabled(item.id, !item.enabled)
    reload()
    toast(t(item.enabled ? 'integrations.toast.webhookDisabled' : 'integrations.toast.webhookEnabled', { url: displayUrl(item.url) }), { tone: 'neutral' })
  }

  const retry = async (item, delivery) => {
    await retryDelivery(item.id, delivery.id)
    reload()
    toast(t('integrations.toast.retried', { event: t(`integrations.events.${delivery.event}.title`) }))
  }

  // ---------- Layout ----------
  const headerAction =
    tab === 'keys' ? (
      <Button variant="primary" size="lg" icon="plus" onClick={() => openDialog({ type: 'createKey' })}>
        {t('integrations.keys.create')}
      </Button>
    ) : tab === 'webhooks' ? (
      <Button variant="primary" size="lg" icon="plus" onClick={() => openDialog({ type: 'webhook' })}>
        {t('integrations.webhooks.add')}
      </Button>
    ) : null

  return (
    <div className="omni-integrations">
      <TopBar breadcrumb={[{ label: t('integrations.title') }]} title={t('integrations.title')} subtitle={t('integrations.subtitle')} actions={headerAction} />

      {!data ? (
        <section className="omni-int-panel" aria-busy={!error}>
          <EmptyState icon={error ? 'alert-triangle' : 'integrations'} title={t(error ? 'integrations.loadError' : 'integrations.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('integrations.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      ) : (
        <>
          <SegmentedTabs
            className="omni-int-tabs"
            label={t('integrations.tabsLabel')}
            value={tab}
            onChange={changeTab}
            items={[
              { value: 'apps', label: t('integrations.tabs.apps'), count: data.apps.length },
              { value: 'keys', label: t('integrations.tabs.keys'), count: data.keys.length },
              { value: 'webhooks', label: t('integrations.tabs.webhooks'), count: data.webhooks.length },
            ]}
          />

          {tab === 'apps' && (
            <ul className="omni-int-grid" aria-label={t('integrations.tabs.apps')}>
              {data.apps.map((item) => (
                <AppCard key={item.id} app={item} highlighted={highlight === item.id} onConnect={connect} onManage={() => openDrawer({ type: 'app', id: item.id })} />
              ))}
            </ul>
          )}
          {tab === 'keys' && <ApiKeysTab keys={data.keys} highlightId={highlight} onCreate={() => openDialog({ type: 'createKey' })} onRevoke={revoke} />}
          {tab === 'webhooks' && (
            <WebhooksTab
              webhooks={data.webhooks}
              highlightId={highlight}
              onAdd={() => openDialog({ type: 'webhook' })}
              onManage={(item) => openDrawer({ type: 'webhook', id: item.id })}
            />
          )}
        </>
      )}

      {app && app.status === 'connected' && (
        <AppDrawer
          app={app}
          onReconnect={(item) => openDialog({ type: 'google', app: item })}
          onEdit={(item) => openDialog({ type: 'settings', app: item })}
          onDisconnect={disconnect}
          onClose={() => setDrawer(null)}
        />
      )}
      {webhook && (
        <WebhookDrawer
          webhook={webhook}
          onSendTest={sendTest}
          onEdit={(item) => openDialog({ type: 'webhook', webhook: item })}
          onToggle={toggleWebhook}
          onRetry={retry}
          onView={(delivery) => openDialog({ type: 'delivery', delivery, webhook })}
          onClose={() => setDrawer(null)}
        />
      )}

      {dialog?.type === 'google' && <GoogleConnectDialog app={dialog.app} onConnected={googleConnected} onClose={closeDialog} />}
      {dialog?.type === 'settings' && <AppSettingsDialog app={dialog.app} onSaved={settingsSaved} onClose={closeDialog} />}
      {dialog?.type === 'createKey' && <CreateKeyDialog onCreated={keyCreated} onClose={closeDialog} />}
      {dialog?.type === 'keyCreated' && <KeyCreatedDialog apiKey={dialog.key} name={dialog.name} onClose={closeDialog} />}
      {dialog?.type === 'webhook' && <WebhookDialog webhook={dialog.webhook} onSaved={webhookSaved} onClose={closeDialog} />}
      {dialog?.type === 'delivery' && <DeliveryDialog delivery={dialog.delivery} webhook={dialog.webhook} onClose={closeDialog} />}
    </div>
  )
}

export default IntegrationsPage
