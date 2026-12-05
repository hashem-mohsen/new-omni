// =============================================================
// <ConnectDialog /> – the "Connect channel" flow (one dialog at a time)
//   choose    Figma "Connect channel — 1. Choose channel" (radio cards 472 × 87,
//             radius 12, picked: border 1.5 navy, #F5F7FC) · Cancel · Continue
//             WhatsApp · Instagram · Messenger · Telegram · Website widget
//             (the widget option goes to /channels/widget)
//   method    "Connect channel — 2. WhatsApp connection method" (QR / META / API)
//   qr · meta · cloud · success   → WhatsAppSteps.jsx
//   pick      "Connect Instagram — Choose account" / "Connect Messenger — Choose
//             Facebook Page" – connected ones greyed with a "Connected" pill (C-18)
//   telegram  "Connect Telegram — Bot token" / "— Invalid token" (C-17)
// start = { step, platform, method?, reconnect? } – the cards open step 2 (C-19),
// Reconnect opens the method's step 3 (C-07; Back = Cancel there).
// onDone(channel, { kind, reconnect, navigateTo? }) – the page closes the flow,
// highlights the row and shows the toast.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Notice from '@/shared/components/Notice/Notice'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { connectAccount, connectTelegram } from '../channels.api'
import { PLATFORMS, STEP_FOR, WHATSAPP_METHODS } from '../channels.utils'
import { ChannelLogo, DialogTitle } from './ChannelParts'
import { CloudStep, MetaStep, QrStep, SuccessStep } from './WhatsAppSteps'

// Radio dot on the end side (Figma) – the card's own ✓ badge is hidden in Channels.scss
const RadioDot = ({ on }) => <span className={`omni-ch-radio ${on ? 'is-on' : ''}`} aria-hidden="true" />

function FlowFooter({ backLabel, onBack, submitLabel, busy, disabled }) {
  return (
    <>
      <Button onClick={onBack}>{backLabel}</Button>
      <Button variant="primary" type="submit" loading={busy} disabled={disabled}>
        {submitLabel}
      </Button>
    </>
  )
}

// ---------- 1. Choose channel ----------
function ChooseStep({ platform, onPick, onNext, onClose }) {
  const { t } = useTranslation()
  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog"
      title={t('channels.choose.title')}
      subtitle={t('channels.choose.subtitle')}
      initialFocus='input[type="radio"]:checked'
      onClose={onClose}
      onSubmit={onNext}
      footer={<FlowFooter backLabel={t('common.cancel')} onBack={onClose} submitLabel={t('channels.continue')} />}
    >
      <div className="omni-ch-options" role="radiogroup" aria-label={t('channels.choose.title')}>
        {[...PLATFORMS, 'widget'].map((id) => (
          <ChoiceCard
            key={id}
            type="radio"
            name="omni-ch-platform"
            value={id}
            checked={platform === id}
            onChange={() => onPick(id)}
            className="omni-ch-option"
            leading={<ChannelLogo platform={id} />}
            title={id === 'widget' ? t('channels.widget.title') : t(`channels.platforms.${id}.name`)}
            description={id === 'widget' ? t('channels.widget.choose') : t(`channels.platforms.${id}.choose`)}
            trailing={<RadioDot on={platform === id} />}
          />
        ))}
      </div>
    </Modal>
  )
}

// ---------- 2. WhatsApp connection method ----------
function MethodStep({ method, onPick, onBack, onNext, onClose }) {
  const { t } = useTranslation()
  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog"
      title={t('channels.method.title')}
      subtitle={t('channels.method.subtitle')}
      initialFocus='input[type="radio"]:checked'
      onClose={onClose}
      onSubmit={onNext}
      footer={<FlowFooter backLabel={t('channels.back')} onBack={onBack} submitLabel={t('channels.continue')} />}
    >
      <div className="omni-ch-options" role="radiogroup" aria-label={t('channels.method.title')}>
        {WHATSAPP_METHODS.map(({ id, tag }) => (
          <ChoiceCard
            key={id}
            type="radio"
            name="omni-ch-method"
            value={id}
            checked={method === id}
            onChange={() => onPick(id)}
            className="omni-ch-option"
            leading={
              <span className="omni-ch-logo omni-ch-logo--text" dir="ltr">
                {tag}
              </span>
            }
            title={t(`channels.methods.${id}.title`)}
            description={t(`channels.methods.${id}.description`)}
            trailing={<RadioDot on={method === id} />}
          />
        ))}
      </div>
      <p className="omni-int-note">{t('channels.method.note')}</p>
    </Modal>
  )
}

// ---------- Instagram account / Facebook Page ----------
function PickStep({ platform, accounts, channels, reconnect, backLabel, onBack, onDone, onClose }) {
  const { t } = useTranslation()
  const { compact } = useFormat()
  const taken = (account) => channels.some((channel) => channel.accountId === account.id && channel.id !== reconnect?.id)
  const [picked, setPicked] = useState(() => reconnect?.accountId ?? accounts.find((account) => !taken(account))?.id ?? null)
  const [busy, setBusy] = useState(false)
  const instagram = platform === 'instagram'

  const connect = async () => {
    if (!picked) return
    setBusy(true)
    try {
      onDone(await connectAccount(platform, picked, reconnect?.id))
    } catch {
      setBusy(false)
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog"
      title={<DialogTitle platform={platform} title={t(`channels.pick.${platform}.title`)} subtitle={t(`channels.pick.${platform}.subtitle`)} />}
      initialFocus='input[type="radio"]:checked'
      onClose={onClose}
      onSubmit={connect}
      footer={<FlowFooter backLabel={backLabel} onBack={onBack} submitLabel={t(`channels.pick.${platform}.submit`)} busy={busy} disabled={!picked} />}
    >
      <div className="omni-ch-options" role="radiogroup" aria-label={t(`channels.pick.${platform}.title`)}>
        {accounts.map((account) => {
          const connected = taken(account)
          return (
            <ChoiceCard
              key={account.id}
              type="radio"
              name="omni-ch-account"
              value={account.id}
              checked={picked === account.id}
              disabled={connected}
              onChange={() => setPicked(account.id)}
              className="omni-ch-option omni-ch-option--account"
              leading={<span className="omni-ch-initials">{account.initials}</span>}
              title={instagram ? account.handle : account.name}
              description={
                instagram
                  ? t('channels.pick.instagram.kind', { name: account.name })
                  : t('channels.pick.messenger.kind', { followers: compact(account.followers) })
              }
              trailing={
                connected ? (
                  <Pill tone="green" size="sm">
                    {t('channels.status.connected')}
                  </Pill>
                ) : (
                  <RadioDot on={picked === account.id} />
                )
              }
            />
          )
        })}
      </div>
      {!picked && <Notice tone="neutral">{t('channels.pick.allConnected')}</Notice>}
      <p className="omni-int-note">{t(`channels.pick.${platform}.note`)}</p>
    </Modal>
  )
}

// ---------- Telegram bot token ----------
function TelegramStep({ reconnect, backLabel, onBack, onDone, onClose }) {
  const { t } = useTranslation()
  const [token, setToken] = useState('')
  const [name, setName] = useState(reconnect?.name ?? '')
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [rejected, setRejected] = useState(false)
  const missing = attempted && !token.trim()

  const connect = async () => {
    setAttempted(true)
    if (!token.trim()) return
    setBusy(true)
    try {
      onDone(await connectTelegram({ token, name, reconnectId: reconnect?.id }))
    } catch (error) {
      setBusy(false)
      setRejected(error.code === 'token')
    }
  }

  return (
    <Modal
      variant="plain"
      className="omni-int-dialog omni-ch-dialog"
      title={<DialogTitle platform="telegram" title={t('channels.telegram.title')} subtitle={t('channels.telegram.subtitle')} />}
      initialFocus="input"
      onClose={onClose}
      onSubmit={connect}
      footer={
        <FlowFooter
          backLabel={backLabel}
          onBack={onBack}
          submitLabel={t(rejected ? 'channels.tryAgain' : 'channels.telegram.submit')}
          busy={busy}
          disabled={missing}
        />
      }
    >
      {rejected && (
        <p className="omni-ch-banner" role="alert">
          {t('channels.telegram.rejected')}
        </p>
      )}
      <div className="omni-ch-howto">
        <h3>{t('channels.telegram.howTo')}</h3>
        <ol>
          {t('channels.telegram.steps', { returnObjects: true }).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <FormField
        label={t('channels.telegram.token')}
        error={missing ? t('channels.errors.required') : rejected ? t('channels.telegram.invalid') : undefined}
        className={rejected ? 'has-error' : ''}
      >
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={missing || rejected || undefined}
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            placeholder="123456789:AAH…"
            value={token}
            onChange={(event) => {
              setToken(event.target.value)
              setRejected(false)
            }}
            suffix={
              rejected ? (
                <span className="omni-int-invalid" aria-hidden="true">
                  !
                </span>
              ) : undefined
            }
          />
        )}
      </FormField>
      <FormField label={t('channels.accountName')} optional={t('channels.optional')} hint={t('channels.telegram.nameHint')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} dir="auto" placeholder={t('channels.telegram.namePlaceholder')} value={name} onChange={(event) => setName(event.target.value)} />
        )}
      </FormField>
    </Modal>
  )
}

// ---------- Controller ----------
function ConnectDialog({ start, data, demo, onDone, onWidget, onClose }) {
  const [step, setStep] = useState(start.step)
  const [platform, setPlatform] = useState(start.platform ?? 'whatsapp')
  const [method, setMethod] = useState(start.method ?? 'embedded')
  const [connected, setConnected] = useState(null)
  const reconnect = start.reconnect ?? null
  const { t } = useTranslation()

  // From step 3: back to the method list (WhatsApp) or the channel list.
  // A reconnect starts at step 3, so there "Back" is "Cancel".
  const backLabel = reconnect ? t('common.cancel') : t('channels.back')
  const back = () => {
    if (reconnect) onClose()
    else setStep(platform === 'whatsapp' && ['qr', 'meta', 'cloud'].includes(step) ? 'method' : 'choose')
  }

  const next = () => {
    if (platform === 'widget') onWidget() // "Website widget" opens its setup page
    else setStep(platform === 'whatsapp' ? 'method' : STEP_FOR[platform])
  }
  const finish = (channel, extra = {}) => onDone(channel, { kind: platform, reconnect: Boolean(reconnect), ...extra })

  switch (step) {
    case 'choose':
      return <ChooseStep platform={platform} onPick={setPlatform} onNext={next} onClose={onClose} />
    case 'method':
      return <MethodStep method={method} onPick={setMethod} onBack={() => setStep('choose')} onNext={() => setStep(STEP_FOR[method])} onClose={onClose} />
    case 'qr':
      return (
        <QrStep
          reconnect={reconnect}
          expireOnly={demo === 'expired'}
          backLabel={backLabel}
          onBack={back}
          onConnected={(channel) => {
            setConnected(channel)
            setStep('success')
          }}
          onClose={onClose}
        />
      )
    case 'meta':
      return (
        <MetaStep
          reconnect={reconnect}
          backLabel={backLabel}
          onBack={back}
          onConnected={(channel) => {
            setConnected(channel)
            setStep('success')
          }}
          onClose={onClose}
        />
      )
    case 'cloud':
      return (
        <CloudStep
          reconnect={reconnect}
          webhook={data.cloudWebhook}
          backLabel={backLabel}
          onBack={back}
          onConnected={(channel) => {
            setConnected(channel)
            setStep('success')
          }}
          onClose={onClose}
        />
      )
    case 'success':
      return <SuccessStep channel={connected} reconnect={reconnect} onDone={finish} />
    case 'pick':
      return (
        <PickStep
          platform={platform}
          accounts={platform === 'instagram' ? data.instagramAccounts : data.facebookPages}
          channels={data.channels}
          reconnect={reconnect}
          backLabel={backLabel}
          onBack={back}
          onDone={finish}
          onClose={onClose}
        />
      )
    case 'telegram':
      return <TelegramStep reconnect={reconnect} backLabel={backLabel} onBack={back} onDone={finish} onClose={onClose} />
    default:
      return null
  }
}

export default ConnectDialog
