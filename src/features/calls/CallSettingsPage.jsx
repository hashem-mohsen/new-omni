// =============================================================
// <CallSettingsPage /> – Figma "Calls · Call settings"
//   <TopBar /> (Dashboard / Calls / Call settings + "Save changes")
//   left: Voice agent – Agent name · Language · WhatsApp number · Default call
//         flow · Greeting message · Information to collect (chips + "+ Add field")
//   right: status card (Active / Not activated) · Related (Call flows, Call logs)
// Not activated (decision C-17): amber banner + "Request activation", the form is
// read-only. Preview it with /calls/settings?demo=inactive (mock is activated).
// "+ Add field" opens a small input; chips can be removed with ✕ (C-18).
// "Save changes" is enabled once something changed; name and greeting are
// required; saving shows the dark toast (C-19). Languages: Arabic, English (C-20).
// Leaving with unsaved changes asks first (useUnsavedChanges).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Chip from '@/shared/components/Chip/Chip'
import Pill from '@/shared/components/Pill/Pill'
import Icon from '@/shared/components/Icon/Icon'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { formatPhone } from '@/features/contacts/contacts.utils'
import { CallsLoading } from './components/CallsParts'
import { useCallsStore } from './callsStore'
import { LANGUAGES, findById, callsBreadcrumb } from './calls.utils'
import './Calls.scss'

function CallSettingsPage() {
  const { t } = useTranslation()
  const calls = useCallsStore()

  if (!calls.ready || !calls.settings) {
    return (
      <div className="omni-calls">
        <TopBar breadcrumb={callsBreadcrumb(t, [{ label: t('calls.settings.title') }])} title={t('calls.settings.title')} subtitle={t('calls.settings.subtitle')} />
        <CallsLoading />
      </div>
    )
  }
  // Re-mount when the saved settings change (e.g. "Set as default flow")
  return <SettingsForm key={JSON.stringify(calls.settings)} />
}

function SettingsForm() {
  const { t } = useTranslation()
  const toast = useToast()
  const { number } = useFormat()
  const [params] = useSearchParams()
  const calls = useCallsStore()
  const { settings, numbers, flows, summary } = calls

  const initial = {
    agentName: settings.agentName,
    language: settings.language,
    numberId: settings.numberId,
    defaultFlowId: settings.defaultFlowId,
    greeting: settings.greeting,
    fields: settings.fields,
  }
  const [values, setValues] = useState(initial)
  const [adding, setAdding] = useState(false)
  const [newField, setNewField] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // TEMPORARY: ?demo=inactive previews the "not activated" state
  const activated = settings.activated && params.get('demo') !== 'inactive'
  const set = (field) => (value) => setValues((current) => ({ ...current, [field]: value }))
  const errors = {
    agentName: !values.agentName.trim() && t('calls.settings.errors.agentName'),
    greeting: !values.greeting.trim() && t('calls.settings.errors.greeting'),
  }
  const valid = !errors.agentName && !errors.greeting
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const activeFlows = flows.filter((flow) => flow.status === 'active')
  const number_ = findById(numbers, values.numberId)

  const addField = () => {
    const label = newField.trim()
    if (label && !values.fields.some((field) => field.label.toLowerCase() === label.toLowerCase())) {
      set('fields')([...values.fields, { id: crypto.randomUUID(), label }])
    }
    setNewField('')
    setAdding(false)
  }

  const save = async () => {
    setSubmitted(true)
    if (!valid || !dirty) return
    setSaving(true)
    try {
      await calls.saveSettings({ ...values, agentName: values.agentName.trim(), greeting: values.greeting.trim() })
      toast(t('calls.settings.savedTitle'), { tone: 'dark', description: t('calls.settings.savedText') })
    } finally {
      setSaving(false)
    }
  }

  const requestActivation = async () => {
    await calls.requestActivation()
    toast(t('calls.settings.requested'))
  }

  return (
    <div className="omni-calls">
      <TopBar
        breadcrumb={callsBreadcrumb(t, [{ label: t('calls.settings.title') }])}
        title={t('calls.settings.title')}
        subtitle={t('calls.settings.subtitle')}
        actions={
          <Button variant="primary" size="lg" loading={saving} disabled={!activated || !dirty || (submitted && !valid)} onClick={save}>
            {t('calls.settings.save')}
          </Button>
        }
      />

      {!activated && (
        <div className="omni-call-banner" role="status">
          <span className="omni-call-banner__icon" aria-hidden="true">
            <Icon name="calls" size={16} />
          </span>
          <span className="omni-call-banner__text">
            <strong>{t('calls.settings.inactive.title')}</strong>
            <span>{t('calls.settings.inactive.text')}</span>
          </span>
          <Button variant="primary" onClick={requestActivation}>
            {t('calls.settings.inactive.action')}
          </Button>
        </div>
      )}

      <div className={`omni-call-settings ${activated ? '' : 'is-inactive'}`}>
        <section className="omni-calls__panel omni-call-settings__main" aria-labelledby="voice-agent-title">
          <h2 id="voice-agent-title" className="omni-call-editor__heading">
            {t('calls.settings.voiceAgent')}
          </h2>
          <div className="omni-call-form__row">
            <FormField label={t('calls.settings.agentName')} error={submitted ? errors.agentName || undefined : undefined}>
              {(id, describedBy) => (
                <TextInput id={id} aria-describedby={describedBy} dir="auto" disabled={!activated} value={values.agentName} onChange={(event) => set('agentName')(event.target.value)} />
              )}
            </FormField>
            <FormField label={t('calls.settings.language')}>
              {(id) => (
                <Select
                  id={id}
                  label={t('calls.settings.language')}
                  disabled={!activated}
                  value={values.language}
                  onChange={set('language')}
                  menuSize="lg"
                  options={LANGUAGES.map((code) => ({ value: code, label: t(`calls.languages.${code}`) }))}
                />
              )}
            </FormField>
            <FormField label={t('calls.settings.number')}>
              {(id) => (
                <Select
                  id={id}
                  label={t('calls.settings.number')}
                  disabled={!activated}
                  value={values.numberId}
                  onChange={set('numberId')}
                  menuSize="lg"
                  options={numbers.map((item) => ({ value: item.id, label: `${item.name} · ${formatPhone(item.phone)}` }))}
                />
              )}
            </FormField>
            <FormField label={t('calls.settings.defaultFlow')}>
              {(id) => (
                <Select
                  id={id}
                  label={t('calls.settings.defaultFlow')}
                  placeholder={t('calls.settings.chooseFlow')}
                  disabled={!activated}
                  value={values.defaultFlowId}
                  onChange={set('defaultFlowId')}
                  menuSize="lg"
                  options={activeFlows.map((flow) => ({ value: flow.id, label: flow.name }))}
                />
              )}
            </FormField>
          </div>

          <FormField label={t('calls.settings.greeting')} error={submitted ? errors.greeting || undefined : undefined}>
            {(id, describedBy) => (
              <TextArea id={id} aria-describedby={describedBy} rows={3} dir="auto" disabled={!activated} value={values.greeting} onChange={(event) => set('greeting')(event.target.value)} />
            )}
          </FormField>

          <div className="omni-field">
            <span className="omni-field__label">{t('calls.settings.collect')}</span>
            <div className="omni-call-fields">
              {values.fields.map((field) => (
                <Chip
                  key={field.id}
                  variant="pill"
                  className="omni-call-field"
                  onRemove={activated ? () => set('fields')(values.fields.filter((item) => item.id !== field.id)) : undefined}
                  removeLabel={t('calls.settings.removeField', { name: field.label })}
                >
                  {field.label}
                </Chip>
              ))}
              {adding ? (
                <input
                  className="omni-call-field-input"
                  autoFocus
                  dir="auto"
                  value={newField}
                  placeholder={t('calls.settings.fieldPlaceholder')}
                  aria-label={t('calls.settings.addField')}
                  onChange={(event) => setNewField(event.target.value)}
                  onBlur={addField}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addField()
                    }
                    if (event.key === 'Escape') {
                      event.stopPropagation()
                      setNewField('')
                      setAdding(false)
                    }
                  }}
                />
              ) : (
                <button type="button" className="omni-call-add-field" disabled={!activated} onClick={() => setAdding(true)}>
                  + {t('calls.settings.addField')}
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="omni-call-settings__side">
          <section className="omni-calls__panel omni-call-status">
            <header>
              <h2>{t('calls.settings.voiceAgent')}</h2>
              <Pill tone={activated ? 'green' : 'neutral'} size="sm" dot>
                {t(activated ? 'calls.settings.active' : 'calls.settings.notActivated')}
              </Pill>
            </header>
            <p>{activated ? t('calls.settings.activeText', { number: number_?.name ?? '' }) : t('calls.settings.inactiveText')}</p>
          </section>

          <section className="omni-calls__panel omni-call-related">
            <h2>{t('calls.settings.related')}</h2>
            <Link to="/calls/flows" className="omni-call-related__link">
              <span>
                <strong>{t('calls.flows.title')}</strong>
                <span>
                  {activated
                    ? t('calls.settings.flowsCount', { count: flows.length, active: activeFlows.length })
                    : t('calls.settings.afterActivation')}
                </span>
              </span>
              <Icon name="arrow-right" size={14} flipRtl />
            </Link>
            <Link to="/calls/logs" className="omni-call-related__link">
              <span>
                <strong>{t('calls.logs.title')}</strong>
                <span>{activated ? t('calls.settings.logsCount', { count: summary?.thisMonth ?? 0, value: number(summary?.thisMonth ?? 0) }) : t('calls.settings.afterActivation')}</span>
              </span>
              <Icon name="arrow-right" size={14} flipRtl />
            </Link>
          </section>
        </div>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default CallSettingsPage
