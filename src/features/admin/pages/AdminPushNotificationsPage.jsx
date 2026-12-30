// =============================================================
// Admin Settings › Push notifications – /admin/settings/push-notifications
// (Figma "Settings · Push notifications — Setup / Send", adapted to Firebase)
//   <TopBar /> Admin / Settings / Push notifications · (• Unsaved changes) [Save changes]
//   Tabs: Setup · Send   (?tab=send – History is hidden, no API: PN-09)
//   Setup – [🔔] Web push · • Configured / Not configured · Subscribers (PN-06/07)
//           Firebase web app: apiKey · authDomain · projectId · storageBucket ·
//                             messagingSenderId · appId · measurementId
//           Web push certificate: vapidKey + Copy (no Generate: PN-05)
//           Service account: clientEmail · privateKey (blurred until 👁, PN-03)
//           (no Default icon – no API: PN-08)
//   Send  – (not set up) amber banner + Go to Setup · (no subscribers) notice (PN-11)
//           New notification: Title (0/50) · Message · Link (https://) ·
//           Send to "All subscribers · N" (PN-10) · [✈ Send notification]
//           Preview: [O] title · message · this site's host (PN-15)
// Data: get_fcm_data + get_fcm_subs. Save → update_fcm_data with every field
// → "Push settings saved". Send → checks the fields (PN-12) → "Send to N
// subscribers?" → send_fcm_manul with every subscriber's token → "Notification
// sent" (PN-14); a failure shows the server's message, a bad private key
// points to Setup (PN-13). Both forms stay mounted, so switching tabs keeps
// what was typed; leaving the page with unsaved settings asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import Select from '@/shared/components/Select/Select'
import Tabs from '@/shared/components/Tabs/Tabs'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CopyButton, NotificationPreview, PushSection, PushStatusCard, SecretArea, SendConfirmDialog } from '../components/PushParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getFcmData, getFcmSubscribers, sendFcmNotification, updateFcmData } from '../admin.api'
import {
  REQUIRED_FIELDS,
  TITLE_MAX,
  WEB_CONFIG_FIELDS,
  isConfigured,
  isPrivateKeyFailure,
  notificationErrors,
  pushErrors,
  toPushForm,
  toPushPayload,
  toSendPayload,
} from '../push.utils'

const TABS = ['setup', 'send']
const PANEL_ID = 'admin-push-panel'
const EMPTY_NOTIFICATION = { title: '', message: '', link: '' }

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

function PushFrame({ actions, busy, tab, onTab, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.pushNotifications') }]}
        title={t('admin.push.title')}
        subtitle={t('admin.push.subtitle')}
        actions={actions}
      />
      {tab && (
        <Tabs
          label={t('admin.push.title')}
          value={tab}
          items={TABS.map((value) => ({ value, label: t(`admin.push.tabs.${value}`) }))}
          onChange={onTab}
          panelId={PANEL_ID}
          className="omni-admin-push__tabs"
        />
      )}
      {children}
    </div>
  )
}

// ---------- Send tab ----------
function SendNotification({ configured, subscribers, subscribersError, onRetry, onGoToSetup }) {
  const { t, i18n } = useTranslation()
  const toast = useToast()
  const errorText = useErrorText()
  const [values, setValues] = useState(EMPTY_NOTIFICATION)
  const [attempted, setAttempted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)

  const count = subscribers?.length ?? 0
  const ready = configured && count > 0
  const errors = attempted ? notificationErrors(values) : {}

  const change = (id) => (event) => setValues((current) => ({ ...current, [id]: event.target.value }))
  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.push.send.errors.${errors[id]}`)}
      </>
    )

  const review = () => {
    setAttempted(true)
    if (!Object.keys(notificationErrors(values)).length) setConfirming(true)
  }

  const send = async () => {
    setSending(true)
    try {
      await sendFcmNotification(toSendPayload(subscribers, values))
      setConfirming(false)
      setValues(EMPTY_NOTIFICATION)
      setAttempted(false)
      toast(t('admin.push.sent.title'), { description: t('admin.push.sent.text', { count, value: count.toLocaleString(i18n.language) }) })
    } catch (problem) {
      const message = errorText(problem)
      setConfirming(false)
      if (isPrivateKeyFailure(message)) {
        toast(t('admin.push.send.failed'), { tone: 'danger', description: t('admin.push.send.privateKeyFailed'), action: { label: t('admin.push.send.goToSetup'), onClick: onGoToSetup } })
      } else {
        toast(t('admin.push.send.failed'), { tone: 'danger', description: message })
      }
    } finally {
      setSending(false)
    }
  }

  const audience = t('admin.push.send.all', { count, value: count.toLocaleString(i18n.language) })

  return (
    <>
      {!configured && (
        <Notice
          tone="warning"
          title={t('admin.push.send.notSetUpTitle')}
          className="omni-admin-push__notice"
          action={
            <Button size="sm" onClick={onGoToSetup}>
              {t('admin.push.send.goToSetup')}
            </Button>
          }
        >
          {t('admin.push.send.notSetUpText')}
        </Notice>
      )}
      {configured && subscribersError && (
        <Notice
          tone="danger"
          icon="alert-circle"
          title={t('admin.push.send.subscribersError')}
          className="omni-admin-push__notice"
          action={
            <Button size="sm" onClick={onRetry}>
              {t('admin.overview.retry')}
            </Button>
          }
        />
      )}
      {configured && subscribers && count === 0 && (
        <Notice tone="info" title={t('admin.push.send.noSubscribersTitle')} className="omni-admin-push__notice">
          {t('admin.push.send.noSubscribersText')}
        </Notice>
      )}

      <div className="omni-admin-push__send">
        <Panel className={`omni-admin-card omni-admin-push__card ${configured ? '' : 'is-disabled'}`}>
          <h2 className="omni-admin-plan-form__title">{t('admin.push.send.title')}</h2>
          <fieldset className="omni-admin-push__fieldset" disabled={!configured}>
            <FormField label={t('admin.push.send.fields.title')} required error={fieldError('title')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  maxLength={TITLE_MAX}
                  autoComplete="off"
                  placeholder={t('admin.push.send.fields.titlePlaceholder')}
                  aria-describedby={describedBy}
                  aria-invalid={errors.title ? true : undefined}
                  value={values.title}
                  onChange={change('title')}
                  suffix={
                    <span className="omni-admin-push__counter" dir="ltr">
                      {values.title.length}/{TITLE_MAX}
                    </span>
                  }
                />
              )}
            </FormField>
            <FormField label={t('admin.push.send.fields.message')} required error={fieldError('message')}>
              {(id, describedBy) => (
                <TextArea
                  id={id}
                  rows={3}
                  placeholder={t('admin.push.send.fields.messagePlaceholder')}
                  aria-describedby={describedBy}
                  aria-invalid={errors.message ? true : undefined}
                  value={values.message}
                  onChange={change('message')}
                />
              )}
            </FormField>
            <FormField label={t('admin.push.send.fields.link')} hint={t('admin.push.send.fields.linkHint')} error={fieldError('link')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  type="url"
                  dir="ltr"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="https://"
                  aria-describedby={describedBy}
                  aria-invalid={errors.link ? true : undefined}
                  value={values.link}
                  onChange={change('link')}
                />
              )}
            </FormField>
            <FormField label={t('admin.push.send.fields.to')}>
              {(id) => <Select id={id} value="all" options={[{ value: 'all', label: audience }]} onChange={() => {}} disabled />}
            </FormField>
          </fieldset>
          <div className="omni-admin-push__send-actions">
            <Button variant="primary" icon="send" disabled={!ready} onClick={review}>
              {t('admin.push.send.button')}
            </Button>
          </div>
        </Panel>

        <NotificationPreview title={values.title} message={values.message} />
      </div>

      {confirming && <SendConfirmDialog count={count} busy={sending} onConfirm={send} onClose={() => setConfirming(false)} />}
    </>
  )
}

// ---------- Setup tab + the page ----------
function PushSettings({ settings, subscribers, subscribersError, onRetrySubscribers, tab, onTab, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const errorText = useErrorText()
  const initial = toPushForm(settings)
  const [values, setValues] = useState(initial)
  const [shown, setShown] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const configured = isConfigured(settings)
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? pushErrors(values) : {}
  const hasErrors = Object.keys(errors).length > 0

  const change = (id) => (event) => setValues((current) => ({ ...current, [id]: event.target.value }))
  const invalid = (id) => (errors[id] ? true : undefined)
  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.push.errors.${errors[id]}`)}
      </>
    )

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(pushErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = toPushPayload(settings, values)
      await updateFcmData(next)
      toast(t('admin.push.saved'))
      onSaved(next)
    } catch (problem) {
      setSaveError(errorText(problem))
      setSaving(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const input = (id, { prefix, suffix, type, autoComplete = 'off' } = {}) => (
    <FormField key={id} label={t(`admin.push.fields.${id}`)} required={REQUIRED_FIELDS.includes(id)} optional={REQUIRED_FIELDS.includes(id) ? undefined : t('agents.fields.optional')} error={fieldError(id)}>
      {(fieldId, describedBy) => (
        <TextInput
          id={fieldId}
          type={type}
          dir="ltr"
          autoComplete={autoComplete}
          spellCheck={false}
          placeholder={t(`admin.push.placeholders.${id}`)}
          aria-describedby={describedBy}
          aria-invalid={invalid(id)}
          prefix={prefix}
          suffix={suffix}
          value={values[id]}
          onChange={change(id)}
        />
      )}
    </FormField>
  )

  const actions =
    tab === 'setup' ? (
      <>
        {dirty && (
          <Pill tone="amber" dot>
            {t('settings.unsaved.label')}
          </Pill>
        )}
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      </>
    ) : null

  return (
    <PushFrame actions={actions} tab={tab} onTab={onTab}>
      <div id={PANEL_ID} role="tabpanel" className="omni-admin-push__panel">
        <div className="omni-admin-push__panel" hidden={tab !== 'setup'}>
          {(hasErrors || saveError) && (
            <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={saveError ? t('admin.push.errors.saveTitle') : t('admin.push.errors.title')}>
              {saveError ?? t('admin.push.errors.text')}
            </Notice>
          )}

          <PushStatusCard configured={configured} subscribers={subscribers} />

          <PushSection title={t('admin.push.web.title')} text={t('admin.push.web.text')} path={t('admin.push.web.path')}>
            <div className="omni-admin-form-row omni-admin-form-row--two">{WEB_CONFIG_FIELDS.map((id) => input(id))}</div>
          </PushSection>

          <PushSection title={t('admin.push.vapid.title')} text={t('admin.push.vapid.text')} path={t('admin.push.vapid.path')}>
            {input('vapidKey', { suffix: <CopyButton value={values.vapidKey.trim()} label={t('admin.push.fields.vapidKey')} /> })}
          </PushSection>

          <PushSection title={t('admin.push.service.title')} text={t('admin.push.service.text')} path={t('admin.push.service.path')}>
            {input('clientEmail', { type: 'email', prefix: <Icon name="mail" size={14} className="omni-admin-general__affix" /> })}
            <FormField label={t('admin.push.fields.privateKey')} required hint={t('admin.push.fields.privateKeyHint')} error={fieldError('privateKey')}>
              {(id, describedBy) => (
                <SecretArea
                  id={id}
                  visible={shown}
                  onToggle={() => setShown((value) => !value)}
                  placeholder="-----BEGIN PRIVATE KEY-----"
                  aria-describedby={describedBy}
                  aria-invalid={invalid('privateKey')}
                  value={values.privateKey}
                  onChange={change('privateKey')}
                />
              )}
            </FormField>
          </PushSection>
        </div>

        <div className="omni-admin-push__panel" hidden={tab !== 'send'}>
          <SendNotification configured={configured} subscribers={subscribers} subscribersError={subscribersError} onRetry={onRetrySubscribers} onGoToSetup={() => onTab('setup')} />
        </div>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </PushFrame>
  )
}

function AdminPushNotificationsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'setup'
  const { data, error, reload } = useApiData(getFcmData)
  const subs = useApiData(getFcmSubscribers)
  // The last saved settings – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)
  const settings = saved ?? data

  const changeTab = (next) => {
    setParams(next === 'setup' ? {} : { tab: next }, { replace: true })
    window.scrollTo({ top: 0 })
  }

  if (!settings) {
    return (
      <PushFrame busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'bell'} title={t(error ? 'admin.push.loadError' : 'admin.push.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </PushFrame>
    )
  }

  // Re-mount after a save so the form starts from the saved values
  return (
    <PushSettings
      key={version}
      settings={settings}
      subscribers={subs.data}
      subscribersError={subs.error && !subs.data ? subs.error : null}
      onRetrySubscribers={subs.reload}
      tab={tab}
      onTab={changeTab}
      onSaved={(next) => {
        setSaved(next)
        setVersion((count) => count + 1)
      }}
    />
  )
}

export default AdminPushNotificationsPage
