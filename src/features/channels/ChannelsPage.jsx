// =============================================================
// <ChannelsPage /> – Figma "Channels"
//   <TopBar /> Dashboard / Channels · "+ Connect channel"
//   "Connected · 3" card (ConnectedList) – or the empty card when nothing is
//     connected (C-09) · red banner + Reconnect for a logged-out number (C-08)
//   "Available channels": WhatsApp · Instagram · Messenger · Telegram ·
//     Website widget ("Set up widget" → /channels/widget – Figma update)
// Dialogs: Connect flow (ConnectDialog) · Rename · Disconnect (confirm, C-10/11)
// Drawer: channel details (ChannelDrawer)
// ?demo=attention – "Sales line" logged out · ?demo=expired – the QR code runs
// out instead of being scanned (both TEMPORARY, for review).
// Data: channels.api.js (mock). After every change the page reloads it.
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import ConnectedList, { ConnectedEmpty } from './components/ConnectedList'
import PlatformCard, { WidgetCard } from './components/PlatformCard'
import ChannelDrawer from './components/ChannelDrawer'
import RenameDialog from './components/RenameDialog'
import ConnectDialog from './components/ConnectDialog'
import { disconnectChannel, getChannels } from './channels.api'
import { PLATFORMS, STEP_FOR, channelsOf, ltr } from './channels.utils'
import '@/features/contacts/Contacts.scss'
import '@/features/integrations/Integrations.scss'
import './Channels.scss'

const HIGHLIGHT_MS = 4000

function ChannelsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const demo = params.get('demo')
  const { data, error, reload } = useApiData(getChannels, { demo: demo === 'attention' ? 'attention' : null })

  // { type: 'connect', start } | { type: 'rename', channel } | { type: 'disconnect', channel }
  const [dialog, setDialog] = useState(null)
  const [drawerId, setDrawerId] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const [removing, setRemoving] = useState(false)

  useEffect(() => {
    if (!highlightId) return undefined
    const timer = setTimeout(() => setHighlightId(null), HIGHLIGHT_MS)
    return () => clearTimeout(timer)
  }, [highlightId])

  const channels = data?.channels ?? []
  const drawerChannel = drawerId ? channels.find((channel) => channel.id === drawerId) : null
  const closeDialog = () => setDialog(null)

  // ---------- Connect / reconnect ----------
  const openConnect = (start) => setDialog({ type: 'connect', start })
  const openWidget = () => navigate('/channels/widget')
  const connectPlatform = (platform) => openConnect({ step: platform === 'whatsapp' ? 'method' : STEP_FOR[platform], platform })
  const reconnect = (channel) => {
    setDrawerId(null)
    openConnect({ step: STEP_FOR[channel.method], platform: channel.platform, method: channel.platform === 'whatsapp' ? channel.method : undefined, reconnect: channel })
  }

  const connected = (channel, { kind, reconnect: again, navigateTo }) => {
    setDialog(null)
    setHighlightId(channel.id)
    reload()
    if (navigateTo) {
      navigate(navigateTo)
      return
    }
    if (kind === 'whatsapp') return // the "connected" step was the confirmation
    if (again) {
      toast(t('channels.toast.reconnected', { name: channel.name }))
      return
    }
    toast(t(`channels.toast.connected.${kind}`), {
      tone: 'dark',
      description: t('channels.toast.connectedText', { name: channel.name }),
      action: { label: t('channels.assignAgents'), onClick: () => navigate('/agents') },
    })
  }

  // ---------- Rename / disconnect ----------
  const renamed = (channel) => {
    setDialog(null)
    setHighlightId(channel.id)
    reload()
    toast(t('channels.toast.renamed', { name: channel.name }))
  }

  const disconnect = async () => {
    const { channel } = dialog
    setRemoving(true)
    try {
      await disconnectChannel(channel.id)
      setDialog(null)
      setDrawerId(null)
      reload()
      toast(t('channels.toast.disconnected', { name: channel.name }), { tone: 'neutral' })
    } finally {
      setRemoving(false)
    }
  }

  const rowAction = (action, channel) => {
    if (action === 'details') setDrawerId(channel.id)
    if (action === 'rename') setDialog({ type: 'rename', channel })
    if (action === 'reconnect') reconnect(channel)
    if (action === 'templates') navigate('/campaigns/templates')
    if (action === 'disconnect') setDialog({ type: 'disconnect', channel })
  }

  const disconnecting = dialog?.type === 'disconnect' ? dialog.channel : null

  return (
    <div className="omni-integrations omni-channels-page">
      <TopBar
        breadcrumb={[{ label: t('channels.title') }]}
        title={t('channels.title')}
        subtitle={t('channels.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => openConnect({ step: 'choose' })}>
            {t('channels.connectChannel')}
          </Button>
        }
      />

      {!data ? (
        <section className="omni-int-panel" aria-busy={!error}>
          <EmptyState icon={error ? 'alert-triangle' : 'channels'} title={t(error ? 'channels.loadError' : 'channels.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('channels.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      ) : (
        <>
          {channels.length ? <ConnectedList channels={channels} checkedAt={data.checkedAt} highlightId={highlightId} onAction={rowAction} /> : <ConnectedEmpty />}

          <section className="omni-ch-available" aria-labelledby="omni-ch-available-title">
            <h2 id="omni-ch-available-title">{t('channels.available')}</h2>
            <ul className="omni-int-grid">
              {PLATFORMS.map((platform) => (
                <PlatformCard key={platform} platform={platform} count={channelsOf(channels, platform).length} onConnect={connectPlatform} />
              ))}
              <WidgetCard onSetUp={openWidget} />
            </ul>
          </section>
        </>
      )}

      {drawerChannel && (
        <ChannelDrawer
          channel={drawerChannel}
          onRename={(channel) => setDialog({ type: 'rename', channel })}
          onReconnect={reconnect}
          onDisconnect={(channel) => setDialog({ type: 'disconnect', channel })}
          onClose={() => setDrawerId(null)}
        />
      )}

      {dialog?.type === 'connect' && data && <ConnectDialog start={dialog.start} data={data} demo={demo} onDone={connected} onWidget={openWidget} onClose={closeDialog} />}
      {dialog?.type === 'rename' && <RenameDialog channel={dialog.channel} onSaved={renamed} onClose={closeDialog} />}
      {disconnecting && (
        <ConfirmDialog
          title={t('channels.disconnect.title', { name: disconnecting.name })}
          description={t(`channels.disconnect.description.${disconnecting.platform}`, { identifier: ltr(disconnecting.identifier), name: disconnecting.name })}
          confirmLabel={t('channels.disconnect.confirm')}
          loading={removing}
          onConfirm={disconnect}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}

export default ChannelsPage
