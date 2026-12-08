// =============================================================
// WhatsApp – step 3 of the connect flow + the "connected" step
//   <QrStep />      Figma "QR · 3a. Scan code (waiting)" / "3b. Code expired"
//                   QR box 220 × 220 (radius 14, border, always white – C-27) ·
//                   "On your phone" 1-2-3 · grey note with the 1:00 countdown;
//                   at 0 → faded code + "Code expired" + "Generate new code" and an
//                   amber note. Real API: gen_qr starts an instance, get_all is
//                   polled until it has a QR (shown) and turns ACTIVE (→ connected).
//   <MetaStep />    "Embedded Signup · 4a. Before you start" → "Continue with
//                   Facebook" → "4b" waiting dialog (no fake Facebook window –
//                   C-15) → connected after ~3 s. Cancel goes back to 4a.
//   <CloudStep />   "Cloud API · 5a. Credentials" / "5b. Verification failed"
//                   Phone number ID * · WhatsApp Business account ID * · Permanent
//                   access token * (Show) · Webhook: Callback URL / Verify token (Copy)
//   <SuccessStep /> "QR · 3c. Connected" / "Embedded Signup · 4c. Connected"
//                   56px green ✓ · title · number · Account name * (C-13) ·
//                   green note (QR) | "Ready to use with this connection" (Meta / API)
//                   Assign agents (QR) | Create a template (Meta / API) · Done
//                   ✕ = Done with the current name (C-14)
// =============================================================
import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import CopyButton from '@/features/integrations/components/CopyButton'
import { SecretInput } from '@/features/integrations/components/AppSettingsDialog'
import { useSession } from '@/shared/session/sessionStore'
import { connectWhatsApp, getQrInstance, renameAccount, startQr } from '../channels.api'
import { NAME_MAX, QR_SECONDS, cloudErrors, nameError } from '../channels.utils'
import { DialogTitle, NumberedSteps } from './ChannelParts'

// How often the QR instance is checked while waiting for the scan
const QR_POLL_MS = 3000
const META_AFTER = 3000
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

function useStepTitle(method, reconnect) {
  const { t } = useTranslation()
  return reconnect ? t('channels.reconnectOf', { name: reconnect.name, method: t(`channels.methods.${method}.connection`) }) : t(`channels.methods.${method}.step`)
}

// ---------- QR code ----------
// "Generate new code" starts a new instance (decision GAP-CH04); closing the
// dialog only stops polling (GAP-CH06).
const qrChannel = (number) => ({
  id: `qr:${number}`,
  key: `qr:${number}`, // account key – the name is saved with renameAccount
  platform: 'whatsapp',
  method: 'qr',
  name: '', // Figma: Account name starts empty
  identifier: `+${number}`,
})

export function QrStep({ reconnect, backLabel, onBack, onConnected, onClose }) {
  const { t } = useTranslation()
  const subtitle = useStepTitle('qr', reconnect)
  const { user } = useSession()
  const ownerUid = user?.uid
  const [attempt, setAttempt] = useState(0) // +1 = new code
  const [uniqueId, setUniqueId] = useState(null)
  const [qr, setQr] = useState(null)
  const [failure, setFailure] = useState(null)
  const [left, setLeft] = useState(QR_SECONDS)
  const expired = left === 0

  // Countdown (restarts with every new code)
  useEffect(() => {
    if (expired) return undefined
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => clearInterval(timer)
  }, [attempt, expired])

  // Start an instance – one tick later, so StrictMode's double mount sends it once
  useEffect(() => {
    if (!ownerUid) return undefined
    let alive = true
    const timer = setTimeout(async () => {
      try {
        const id = await startQr(ownerUid)
        if (alive) setUniqueId(id)
      } catch (error) {
        if (alive) setFailure(error)
      }
    })
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [ownerUid, attempt])

  // Poll the instance until it is linked (stops while the code is expired)
  const linked = useEffectEvent((number) => onConnected(qrChannel(number)))
  useEffect(() => {
    if (!uniqueId || expired) return undefined
    let alive = true
    let timer
    const poll = async () => {
      try {
        const instance = await getQrInstance(uniqueId)
        if (!alive) return
        if (instance?.status === 'ACTIVE' && instance.number) {
          linked(instance.number)
          return
        }
        if (instance?.qr) setQr(instance.qr)
      } catch {
        // A failed check is retried on the next tick
      }
      if (alive) timer = setTimeout(poll, QR_POLL_MS)
    }
    timer = setTimeout(poll, QR_POLL_MS)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [uniqueId, expired])

  const regenerate = () => {
    setUniqueId(null)
    setQr(null)
    setFailure(null)
    setLeft(QR_SECONDS)
    setAttempt((count) => count + 1)
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog omni-ch-dialog--qr"
      title={<DialogTitle platform="whatsapp" title={t('channels.qr.title')} subtitle={subtitle} />}
      onClose={onClose}
      footer={<Button onClick={onBack}>{backLabel}</Button>}
    >
      <div className="omni-ch-qr">
        <div className={`omni-ch-qr__box ${expired ? 'is-expired' : ''}`}>
          {qr ? (
            <img src={qr} alt={t('channels.qr.label')} className={`omni-ch-qr__art ${expired ? 'is-expired' : ''}`} />
          ) : (
            !failure && !expired && <span className="omni-int-note">{t('channels.qr.generating')}</span>
          )}
          {(expired || failure) && (
            <div className="omni-ch-qr__expired">
              {expired && <strong>{t('channels.qr.expired')}</strong>}
              <Button variant="primary" onClick={regenerate}>
                {t('channels.qr.generate')}
              </Button>
            </div>
          )}
        </div>
        <div className="omni-ch-qr__help">
          <h3>{t('channels.qr.onPhone')}</h3>
          <NumberedSteps items={t('channels.qr.steps', { returnObjects: true })} />
        </div>
      </div>
      {failure ? (
        <p className="omni-int-note omni-ch-note--warning" role="alert">
          {failure.message}
        </p>
      ) : expired ? (
        <p className="omni-int-note omni-ch-note--warning" role="status">
          {t('channels.qr.expiredNote', { seconds: QR_SECONDS })}
        </p>
      ) : (
        <p className="omni-int-note" aria-live="off">
          {t('channels.qr.waiting', { time: clock(left) })}
        </p>
      )}
    </Modal>
  )
}

// ---------- Meta Embedded Signup ----------
export function MetaStep({ reconnect, backLabel, onBack, onConnected, onClose }) {
  const { t } = useTranslation()
  const subtitle = useStepTitle('embedded', reconnect)
  const [waiting, setWaiting] = useState(false)

  // Mock: the Facebook window finishes after a moment (C-15)
  const signedUp = useEffectEvent((channel) => onConnected(channel))
  useEffect(() => {
    if (!waiting) return undefined
    let alive = true
    const timer = setTimeout(async () => {
      const channel = await connectWhatsApp('embedded', { reconnectId: reconnect?.id })
      if (alive) signedUp(channel)
    }, META_AFTER)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [waiting, reconnect])

  const title = <DialogTitle platform="whatsapp" title={t('channels.meta.title')} subtitle={subtitle} />

  if (waiting) {
    return (
      <Modal variant="plain" className="omni-int-dialog omni-ch-dialog omni-ch-dialog--wide" title={title} onClose={onClose} footer={<Button onClick={() => setWaiting(false)}>{t('common.cancel')}</Button>}>
        <p className="omni-int-note" role="status">
          {t('channels.meta.waiting')}
        </p>
      </Modal>
    )
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog"
      title={title}
      onClose={onClose}
      onSubmit={() => setWaiting(true)}
      footer={
        <>
          <Button onClick={onBack}>{backLabel}</Button>
          <Button variant="primary" type="submit">
            {t('channels.meta.continue')}
          </Button>
        </>
      }
    >
      <div className="omni-ch-howto">
        <h3>{t('channels.meta.intro')}</h3>
        <NumberedSteps items={t('channels.meta.steps', { returnObjects: true })} />
      </div>
      <p className="omni-int-note">{t('channels.meta.note')}</p>
    </Modal>
  )
}

// ---------- Cloud API (manual) ----------
const EMPTY_CLOUD = { phoneNumberId: '', wabaId: '', token: '' }

export function CloudStep({ reconnect, webhook, backLabel, onBack, onConnected, onClose }) {
  const { t } = useTranslation()
  const subtitle = useStepTitle('cloud', reconnect)
  const [values, setValues] = useState(EMPTY_CLOUD)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rejected, setRejected] = useState(false)
  const errors = attempted ? cloudErrors(values) : {}
  const blocked = Object.keys(errors).length > 0

  const set = (field) => (event) => {
    const { value } = event.target
    setValues((current) => ({ ...current, [field]: value }))
    if (field === 'token') setRejected(false)
  }

  const verify = async () => {
    setAttempted(true)
    if (Object.keys(cloudErrors(values)).length) return
    setBusy(true)
    try {
      onConnected(await connectWhatsApp('cloud', { ...values, reconnectId: reconnect?.id }))
    } catch (error) {
      setBusy(false)
      setRejected(error.code === 'token')
    }
  }

  const idField = (field) => (
    <FormField label={t(`channels.cloud.${field}`)} required error={errors[field] ? t(`channels.errors.${errors[field]}`) : undefined}>
      {(id, describedBy) => (
        <TextInput id={id} aria-describedby={describedBy} aria-invalid={Boolean(errors[field]) || undefined} dir="ltr" inputMode="numeric" autoComplete="off" value={values[field]} onChange={set(field)} />
      )}
    </FormField>
  )

  const copyField = (field, value) => (
    <div className="omni-ch-copy-field">
      <span className="omni-field__label">{t(`channels.cloud.${field}`)}</span>
      <div className="omni-int-secret omni-int-secret--light">
        <code dir="ltr">{value}</code>
        <CopyButton value={value} label={t('channels.cloud.copyNamed', { name: t(`channels.cloud.${field}`) })} />
      </div>
    </div>
  )

  const tokenError = errors.token ? t(`channels.errors.${errors.token}`) : rejected ? t('channels.cloud.rejected') : undefined

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog omni-ch-dialog--wide"
      title={<DialogTitle platform="whatsapp" title={t('channels.cloud.title')} subtitle={subtitle} />}
      initialFocus="input"
      onClose={onClose}
      onSubmit={verify}
      footer={
        <>
          <Button onClick={onBack}>{backLabel}</Button>
          <Button variant="primary" type="submit" loading={busy} disabled={blocked}>
            {t(rejected ? 'channels.tryAgain' : 'channels.cloud.submit')}
          </Button>
        </>
      }
    >
      {rejected && (
        <p className="omni-ch-banner" role="alert">
          {t('channels.cloud.failed')}
        </p>
      )}
      {idField('phoneNumberId')}
      {idField('wabaId')}
      <FormField label={t('channels.cloud.token')} required hint={t('channels.cloud.tokenHint')} error={tokenError}>
        {(id, describedBy) => <SecretInput id={id} describedBy={describedBy} value={values.token} invalid={Boolean(tokenError)} flagged={rejected} onChange={set('token')} />}
      </FormField>
      <h3 className="omni-ch-subheading">{t('channels.cloud.webhook')}</h3>
      {copyField('callbackUrl', webhook.callbackUrl)}
      {copyField('verifyToken', webhook.verifyToken)}
    </Modal>
  )
}

// ---------- Connected ----------
export function SuccessStep({ channel, reconnect, onDone }) {
  const { t } = useTranslation()
  const qr = channel.method === 'qr'
  const [name, setName] = useState(reconnect?.name ?? channel.name)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState(null)
  const error = attempted ? nameError(name) : null

  // Saves the name (when it changed) and hands the channel back to the page.
  // QR accounts are real (account/rename, channel.key); the rest is still mock.
  const finish = async (navigateTo, { force = false } = {}) => {
    const invalid = nameError(name)
    if (invalid && !force) {
      setAttempted(true)
      return
    }
    let saved = channel
    const value = name.trim()
    if (!invalid && value !== channel.name) {
      setBusy(true)
      setServerError(null)
      try {
        // Mock connections (no key) are not saved anywhere yet
        if (channel.key) await renameAccount(channel.key, value)
        saved = { ...channel, name: value }
      } catch (failure) {
        setBusy(false)
        // ✕ still closes; Done keeps the dialog open with the message
        if (!force) {
          setServerError(failure)
          return
        }
      }
    }
    onDone(saved, { navigateTo })
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog omni-ch-dialog--wide"
      title={<DialogTitle platform="whatsapp" title={t('channels.success.title')} subtitle={t(`channels.methods.${channel.method}.connection`)} />}
      initialFocus="input"
      onClose={() => finish(undefined, { force: true })}
      onSubmit={() => finish()}
      footer={
        <>
          {qr ? (
            <Button onClick={() => finish('/agents')}>{t('channels.assignAgents')}</Button>
          ) : (
            <Button onClick={() => finish('/campaigns/templates/new')}>{t('channels.success.createTemplate')}</Button>
          )}
          <Button variant="primary" type="submit" loading={busy} disabled={Boolean(error)}>
            {t('channels.done')}
          </Button>
        </>
      }
    >
      <div className="omni-ch-success" role="status">
        <span className="omni-ch-success__icon" aria-hidden="true">
          <Icon name="check" size={24} />
        </span>
        <h3>{t(qr ? 'channels.success.qrTitle' : 'channels.success.businessTitle')}</h3>
        <p>
          {qr ? (
            <>
              <bdi dir="ltr">{channel.identifier}</bdi> {t('channels.success.linked')}
            </>
          ) : (
            <>
              <bdi>{channel.businessAccount}</bdi> · <bdi dir="ltr">{channel.identifier}</bdi>
            </>
          )}
        </p>
      </div>
      <FormField
        label={t('channels.accountName')}
        required
        hint={qr ? t('channels.success.nameHint') : undefined}
        error={error ? t(`channels.errors.${error}`, { max: NAME_MAX }) : serverError?.message}
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(error || serverError) || undefined}
            dir="auto"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setServerError(null)
            }}
          />
        )}
      </FormField>
      {qr ? (
        <p className="omni-int-note omni-ch-note--success">{t('channels.success.qrNote')}</p>
      ) : (
        <div className="omni-int-permissions">
          <p>{t('channels.success.ready')}</p>
          <ul>
            {t('channels.success.readyItems', { returnObjects: true }).map((item) => (
              <li key={item}>
                <Icon name="check" size={13} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  )
}
