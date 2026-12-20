// =============================================================
// <SettingsPage /> – Figma "Settings" (General · Labels · Roles & permissions ·
//   Notifications · Subscription), one URL per section (decision S-01)
//   <TopBar /> (Dashboard / Settings) · header button per section (S-02)
//   nav card (240 wide) · section card
// General / Notifications are saved as a whole: header "Save changes" (disabled
// until something changes) + the "You have unsaved changes" bar (S-03).
// Leaving one of them with unsaved changes (another section, the sidebar,
// browser back…) asks first (useUnsavedChanges); Discard drops the draft.
// Labels / roles / subscription data are loaded here so the header buttons
// can open their dialogs.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import GeneralSection from './components/GeneralSection'
import LabelsSection from './components/LabelsSection'
import LabelDialog from './components/LabelDialog'
import RolesSection from './components/RolesSection'
import CreateRoleDialog from './components/CreateRoleDialog'
import NotificationsSection from './components/NotificationsSection'
import SubscriptionSection from './components/SubscriptionSection'
import SalesDialog from './components/SalesDialog'
import UnsavedBar from './components/UnsavedBar'
import { useDraft } from './components/useDraft'
import { getLabels, getNotifications, getRoles, getSubscription, getWorkspace, saveNotifications, saveWorkspace } from './settings.api'
import { SECTIONS, validateWorkspace } from './settings.utils'
import '@/features/contacts/Contacts.scss'
import './Settings.scss'

function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { section = 'general' } = useParams()

  const general = useDraft(getWorkspace, saveWorkspace)
  const notifications = useDraft(getNotifications, saveNotifications)
  const labels = useApiData(getLabels)
  const roles = useApiData(getRoles)
  const subscription = useApiData(getSubscription)

  const [attempted, setAttempted] = useState(false)
  // { type: 'label', label? } | { type: 'role' } | { type: 'sales', topic }
  const [dialog, setDialog] = useState(null)
  // Label row that was just added (soft background until the next action)
  const [newLabelId, setNewLabelId] = useState(null)

  const form = section === 'general' ? general : section === 'notifications' ? notifications : null
  const guard = useUnsavedChanges(Boolean(form?.dirty) && !form.saving)

  if (!SECTIONS.includes(section)) return <Navigate to="/settings/general" replace />

  const generalErrors = attempted ? validateWorkspace(general.value ?? { name: '', url: '' }) : {}

  const go = (next) => {
    if (next === section) return
    if (!form?.dirty) {
      setAttempted(false)
      setNewLabelId(null)
    }
    navigate(`/settings/${next}`)
  }

  const discardAndGo = () => {
    form?.discard()
    setAttempted(false)
    setNewLabelId(null)
    guard.leave()
  }

  const discard = () => {
    form.discard()
    setAttempted(false)
  }

  const save = async () => {
    if (section === 'general') {
      setAttempted(true)
      if (Object.keys(validateWorkspace(general.value)).length) return
      await general.save()
      setAttempted(false)
      toast(t('settings.toast.saved'), { tone: 'dark', description: t('settings.toast.savedText') })
      return
    }
    await notifications.save()
    toast(t('settings.toast.notifications'), { tone: 'dark', description: t('settings.toast.notificationsText') })
  }

  const labelSaved = (label, { editing }) => {
    setDialog(null)
    labels.reload()
    if (editing) {
      toast(t('settings.toast.labelUpdated'), { tone: 'dark', description: t('settings.toast.labelUpdatedText', { name: label.name }) })
      return
    }
    setNewLabelId(label.id)
    toast(t('settings.toast.labelCreated'), { tone: 'dark', description: t('settings.toast.labelCreatedText', { name: label.name }) })
  }

  const labelDeleted = (label) => {
    setDialog(null)
    labels.reload()
    toast(t('settings.toast.labelDeleted', { name: label.name }), { tone: 'neutral' })
  }

  const salesSent = () => {
    setDialog(null)
    toast(t('settings.toast.salesSent'), { tone: 'dark', description: t('settings.toast.salesSentText') })
  }

  const headerAction = {
    general: (
      <Button variant="primary" size="lg" disabled={!general.dirty} loading={general.saving} onClick={save}>
        {t('settings.saveChanges')}
      </Button>
    ),
    notifications: (
      <Button variant="primary" size="lg" disabled={!notifications.dirty} loading={notifications.saving} onClick={save}>
        {t('settings.saveChanges')}
      </Button>
    ),
    labels: (
      <Button variant="primary" size="lg" icon="plus" disabled={!labels.data} onClick={() => setDialog({ type: 'label' })}>
        {t('settings.labels.create')}
      </Button>
    ),
    roles: (
      <Button variant="primary" size="lg" icon="plus" disabled={!roles.data} onClick={() => setDialog({ type: 'role' })}>
        {t('settings.roles.create')}
      </Button>
    ),
    subscription: (
      <Button variant="primary" size="lg" onClick={() => setDialog({ type: 'sales', topic: 'enterprise' })}>
        {t('settings.subscription.talkToSales')}
      </Button>
    ),
  }[section]

  // Data of the open section: loading / error states
  const source = { general, notifications, labels, roles, subscription }[section]
  const loaded = section === 'general' || section === 'notifications' ? source.value : source.data

  const renderSection = () => {
    if (!loaded) {
      return (
        <EmptyState icon={source.error ? 'alert-triangle' : 'settings'} title={t(source.error ? 'settings.loadError' : 'settings.loading')}>
          {source.error && (
            <Button variant="primary" onClick={source.reload}>
              {t('settings.retry')}
            </Button>
          )}
        </EmptyState>
      )
    }
    switch (section) {
      case 'general':
        return <GeneralSection values={general.value} errors={generalErrors} onChange={general.update} />
      case 'labels':
        return <LabelsSection labels={labels.data} newId={newLabelId} onCreate={() => setDialog({ type: 'label' })} onEdit={(label) => setDialog({ type: 'label', label })} />
      case 'roles':
        return <RolesSection roles={roles.data} />
      case 'notifications':
        return <NotificationsSection values={notifications.value} onChange={notifications.update} />
      default:
        return <SubscriptionSection subscription={subscription.data} onTalkToSales={(topic) => setDialog({ type: 'sales', topic })} />
    }
  }

  return (
    <div className="omni-settings">
      <TopBar breadcrumb={[{ label: t('settings.title') }]} title={t('settings.title')} subtitle={t('settings.subtitle')} actions={headerAction} />

      <div className="omni-settings__layout">
        <nav className="omni-settings__nav" aria-label={t('settings.navLabel')}>
          {SECTIONS.map((id) => (
            <button key={id} type="button" className={`omni-settings__nav-item ${id === section ? 'is-active' : ''}`} aria-current={id === section ? 'page' : undefined} onClick={() => go(id)}>
              {t(`settings.sections.${id}`)}
            </button>
          ))}
        </nav>

        <section className="omni-settings__card" aria-labelledby="omni-settings-section">
          <header className="omni-settings__heading">
            <h2 id="omni-settings-section">{t(`settings.${section}.title`)}</h2>
            <p>{t(`settings.${section}.subtitle`)}</p>
          </header>
          {renderSection()}
        </section>
      </div>

      {form?.dirty && <UnsavedBar saving={form.saving} onDiscard={discard} onSave={save} />}

      {guard.blocked && (
        <ConfirmDialog
          tone="warning"
          title={t('settings.leave.title')}
          description={t('settings.leave.text')}
          confirmLabel={t('settings.leave.confirm')}
          onConfirm={discardAndGo}
          onClose={guard.stay}
        />
      )}
      {dialog?.type === 'label' && (
        <LabelDialog label={dialog.label} labels={labels.data} onSaved={labelSaved} onDeleted={labelDeleted} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === 'role' && <CreateRoleDialog roles={roles.data} onClose={() => setDialog(null)} />}
      {dialog?.type === 'sales' && <SalesDialog topic={dialog.topic} onSent={salesSent} onClose={() => setDialog(null)} />}
    </div>
  )
}

export default SettingsPage
