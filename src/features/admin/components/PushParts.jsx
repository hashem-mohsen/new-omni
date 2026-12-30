// =============================================================
// Settings › Push notifications – pieces of the page
//   <PushStatusCard />   [🔔] Web push · • Configured / Not configured · Subscribers
//   <PushSection />      card title + subtitle + Firebase console path
//   <CopyButton />       "Copy" inside a field (web push key)
//   <SecretArea />       private key textarea, blurred until 👁 (PN-03)
//   <NotificationPreview /> [O] title · message · this site's host (PN-15)
//   <SendConfirmDialog /> "Send to N subscribers?" · Cancel · Send now
// =============================================================
import { useTranslation } from 'react-i18next'
import BrandLogo from '@/shared/components/BrandLogo/BrandLogo'
import Button from '@/shared/components/Button/Button'
import { TextArea } from '@/shared/components/FormField/FormField'
import IconTile from '@/shared/components/IconTile/IconTile'
import Modal from '@/shared/components/Modal/Modal'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import { useToast } from '@/shared/components/Toast/toastStore'
import { SecretToggle } from './ChannelParts'

export function PushStatusCard({ configured, subscribers }) {
  const { t, i18n } = useTranslation()
  return (
    <Panel className="omni-admin-card omni-admin-push__card">
      <div className="omni-admin-social__head">
        <IconTile icon="bell" size={32} iconSize={15} className="omni-admin-soft-tile" />
        <span className="omni-admin-social__title">
          <span className="omni-admin-plan-form__title">{t('admin.push.status.title')}</span>
          <span className="omni-admin-plan-form__subtitle">{t('admin.push.status.text')}</span>
        </span>
        <Pill size="sm" tone={configured ? 'green' : 'neutral'} dot className="omni-admin-social__status">
          {t(configured ? 'admin.push.status.configured' : 'admin.push.status.notConfigured')}
        </Pill>
      </div>
      {configured && (
        <div className="omni-admin-push__stats">
          <div className="omni-admin-push__stat">
            <span className="omni-admin-push__stat-label">{t('admin.push.status.subscribers')}</span>
            <strong className="omni-admin-push__stat-value">{subscribers ? subscribers.length.toLocaleString(i18n.language) : '—'}</strong>
          </div>
        </div>
      )}
    </Panel>
  )
}

export function PushSection({ title, text, path, children }) {
  return (
    <Panel className="omni-admin-card omni-admin-push__card">
      <header className="omni-admin-push__section-head">
        <h2 className="omni-admin-plan-form__title">{title}</h2>
        <p className="omni-admin-plan-form__subtitle">{text}</p>
        {path && (
          <p className="omni-admin-push__path" dir="ltr">
            {path}
          </p>
        )}
      </header>
      {children}
    </Panel>
  )
}

export function CopyButton({ value, label }) {
  const { t } = useTranslation()
  const toast = useToast()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast(t('admin.push.copied', { name: label }))
    } catch {
      toast(t('admin.channels.copyFailed'), { tone: 'danger' })
    }
  }
  return (
    <Button size="sm" icon="copy" disabled={!value} className="omni-admin-push__copy" aria-label={`${t('admin.channels.copy')} ${label}`} onClick={copy}>
      {t('admin.channels.copy')}
    </Button>
  )
}

export function SecretArea({ visible, onToggle, ...rest }) {
  return (
    <div className={`omni-admin-push__secret ${visible ? '' : 'is-hidden'}`}>
      <TextArea dir="ltr" rows={5} spellCheck={false} autoComplete="off" {...rest} />
      <SecretToggle visible={visible} onToggle={onToggle} />
    </div>
  )
}

export function NotificationPreview({ title, message }) {
  const { t } = useTranslation()
  return (
    <Panel className="omni-admin-card omni-admin-push__preview">
      <h2 className="omni-admin-plan-form__title">{t('admin.push.send.preview')}</h2>
      <div className="omni-admin-push__bubble">
        <BrandLogo size={36} className="omni-admin-push__bubble-icon" />
        <div className="omni-admin-push__bubble-text">
          <strong className={title.trim() ? '' : 'is-empty'}>{title.trim() || t('admin.push.send.previewTitle')}</strong>
          <span className={message.trim() ? '' : 'is-empty'}>{message.trim() || t('admin.push.send.previewMessage')}</span>
          <small dir="ltr">{window.location.host}</small>
        </div>
      </div>
      <p className="omni-admin-general__hint">{t('admin.push.send.previewHint')}</p>
    </Panel>
  )
}

export function SendConfirmDialog({ count, busy, onConfirm, onClose }) {
  const { t, i18n } = useTranslation()
  return (
    <Modal
      size="sm"
      variant="plain"
      icon="send"
      title={t('admin.push.confirm.title', { count, value: count.toLocaleString(i18n.language) })}
      subtitle={t('admin.push.confirm.text')}
      onClose={busy ? () => {} : onClose}
      className="omni-admin-dialog"
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" loading={busy} onClick={onConfirm}>
            {t(busy ? 'admin.push.confirm.sending' : 'admin.push.confirm.send')}
          </Button>
        </>
      }
    />
  )
}
