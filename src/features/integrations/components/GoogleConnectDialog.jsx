// =============================================================
// <GoogleConnectDialog /> – Figma "Integrations — Connect Google Drive"
//   520 wide · Google tile + "Connect Google Drive" · "Use Drive in your automation flows."
//   box (#F7F8FA, radius 10, padding 12 14, gap 8): "OMNI will be able to" + ✓ lines
//   notice (#F5F7FC): "You'll sign in with Google in a new window…"
//   Cancel · Sign in with Google
// Mock: the sign-in resolves after a moment (decision I-08). Also used for
// Reconnect (I-12).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import { connectGoogle } from '../integrations.api'
import { AppTile } from './AppCard'

function GoogleConnectDialog({ app, onConnected, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const permissions = t(`integrations.apps.${app.id}.permissions`, { returnObjects: true })

  const signIn = async () => {
    setBusy(true)
    try {
      onConnected(await connectGoogle(app.id))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-int-dialog--google"
      title={
        <span className="omni-int-dialog__title">
          <AppTile app={app} size={40} />
          <span>
            {t('integrations.google.title', { name: app.name })}
            <small>{t(`integrations.apps.${app.id}.use`)}</small>
          </span>
        </span>
      }
      onClose={onClose}
      onSubmit={signIn}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={busy}>
            {t('integrations.google.signIn')}
          </Button>
        </>
      }
    >
      <div className="omni-int-permissions">
        <p>{t('integrations.google.ableTo')}</p>
        <ul>
          {permissions.map((line) => (
            <li key={line}>
              <Icon name="check" size={14} />
              {line}
            </li>
          ))}
        </ul>
      </div>
      <p className="omni-int-note">{t('integrations.google.note')}</p>
    </Modal>
  )
}

export default GoogleConnectDialog
