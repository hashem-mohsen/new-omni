// =============================================================
// <ApiKeysTab /> – Figma "Integrations — API keys"
//   card (radius 16, padding 16, gap 12): "API keys"
//   table: Name (+ description) · Key "omni_live_••••••••3f9a" ·
//          Created by (+ date) · Last used ("Never" for a new key, I-06) · Revoke
//   grey notice: "Keys give full access to your workspace's API…"
// Revoke → ConfirmDialog (Figma "Revoke API key (confirm)") → removed + toast (I-07)
// No keys → empty state with "Create API key" (I-04)
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import DataTable from '@/shared/components/DataTable/DataTable'
import { maskedKey } from '../integrations.utils'
import { useIntegrationText } from './useIntegrationText'
import { IntegrationsEmpty, Stacked } from './IntegrationsParts'

function ApiKeysTab({ keys, highlightId, onCreate, onRevoke }) {
  const { t } = useTranslation()
  const text = useIntegrationText()
  const [revoking, setRevoking] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!keys.length) {
    return (
      <IntegrationsEmpty icon="lock" title={t('integrations.keys.emptyTitle')} description={t('integrations.keys.emptyText')}>
        <Button variant="primary" onClick={onCreate}>
          {t('integrations.keys.create')}
        </Button>
      </IntegrationsEmpty>
    )
  }

  const revoke = async () => {
    setBusy(true)
    try {
      await onRevoke(revoking)
      setRevoking(null)
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    { key: 'name', header: t('integrations.keys.name'), rowHeader: true, width: '24%', render: (key) => <Stacked title={key.name} text={key.description} /> },
    {
      key: 'key',
      header: t('integrations.keys.key'),
      width: '24%',
      render: (key) => (
        <span className="omni-int-key" dir="ltr">
          {maskedKey(key.last4)}
        </span>
      ),
    },
    { key: 'createdBy', header: t('integrations.keys.createdBy'), width: '20%', render: (key) => <Stacked title={key.createdBy} text={<bdi>{text.date(key.createdAt)}</bdi>} /> },
    { key: 'lastUsed', header: t('integrations.keys.lastUsed'), width: '16%', render: (key) => <span className="omni-int-strong">{text.when(key.lastUsedAt)}</span> },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('integrations.actions')}</span>,
      render: (key) => (
        <Button className="omni-int-table-btn" onClick={() => setRevoking(key)} aria-label={t('integrations.keys.revokeNamed', { name: key.name })}>
          {t('integrations.keys.revoke')}
        </Button>
      ),
    },
  ]

  return (
    <section className="omni-int-panel" aria-labelledby="omni-int-keys-title">
      <h2 id="omni-int-keys-title" className="omni-int-panel__title">
        {t('integrations.keys.title')}
      </h2>
      <DataTable
        label={t('integrations.keys.title')}
        className="omni-int-table"
        columns={columns}
        rows={keys}
        rowKey={(key) => key.id}
        rowClassName={(key) => (key.id === highlightId ? 'is-highlighted' : '')}
        minWidth={760}
      />
      <p className="omni-int-note omni-int-note--hug">{t('integrations.keys.note')}</p>

      {revoking && (
        <ConfirmDialog
          title={t('integrations.keys.revokeTitle', { name: revoking.name })}
          description={t('integrations.keys.revokeText')}
          confirmLabel={t('integrations.keys.revokeConfirm')}
          loading={busy}
          onConfirm={revoke}
          onClose={() => setRevoking(null)}
        />
      )}
    </section>
  )
}

export default ApiKeysTab
