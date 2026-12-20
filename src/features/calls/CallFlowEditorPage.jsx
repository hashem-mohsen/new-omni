// =============================================================
// <CallFlowEditorPage /> – Figma "Call flows — Call flow editor"
//   /calls/flows/new  · /calls/flows/:id  (?activate=1 shows what blocks activation)
//   <TopBar /> (Dashboard / Calls / Call flows / <name>) + status · Save draft ·
//   Save changes (active) | Activate (draft)
//   left card: WhatsApp number · Language · Steps (cards, ⋮ menu) · + Add step
//   right card: the selected step – type · what the agent says · save the answer
//   as (questions) · Required answer · Delete step
// Decisions: Say / Ask / End only, + Add step adds a question before "End"
// (C-10); step menu Move up / Move down / Duplicate / Delete (C-11); "save as"
// lists the Call settings fields (C-12); activation needs a number and every
// step complete, errors as in Figma "validation error" (C-13); a new flow starts
// as a draft with Greeting + End (C-14); leaving with unsaved changes asks first
// (useUnsavedChanges – replaces C-15, decision 2026-12-19).
// "Save draft" saves without checks and keeps / makes the flow a draft.
// New flows get a name field above the number (no Figma spec – flagged).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Menu from '@/shared/components/Menu/Menu'
import Pill from '@/shared/components/Pill/Pill'
import Notice from '@/shared/components/Notice/Notice'
import Switch from '@/shared/components/Switch/Switch'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { formatPhone } from '@/features/contacts/contacts.utils'
import { CallsLoading } from './components/CallsParts'
import { useCallsStore } from './callsStore'
import { FLOW_TONES, LANGUAGES, STEP_TYPES, fieldLabel, findById, flowIssues, issueCount, callsBreadcrumb } from './calls.utils'
import './Calls.scss'

const newStep = (type, extra = {}) => ({ id: crypto.randomUUID(), type, title: '', text: '', ...(type === 'ask' ? { field: '', required: true } : {}), ...extra })

function CallFlowEditorPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const calls = useCallsStore()
  const isNew = !id || id === 'new'
  const flow = isNew ? null : findById(calls.flows, id)

  return (
    <div className="omni-calls">
      {!calls.ready ? (
        <>
          <TopBar breadcrumb={callsBreadcrumb(t, [{ label: t('calls.flows.title'), to: '/calls/flows' }])} title={t('calls.flows.title')} />
          <CallsLoading />
        </>
      ) : !isNew && !flow ? (
        <>
          <TopBar breadcrumb={callsBreadcrumb(t, [{ label: t('calls.flows.title'), to: '/calls/flows' }])} title={t('calls.flows.title')} />
          <section className="omni-calls__card">
            <EmptyState icon="calls" title={t('calls.editor.notFound')} />
          </section>
        </>
      ) : (
        <Editor key={id ?? 'new'} flow={flow} isNew={isNew} />
      )}
    </div>
  )
}

function Editor({ flow, isNew }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const calls = useCallsStore()
  const { numbers, settings } = calls

  const [initial] = useState(
    () =>
      flow ?? {
        name: '',
        numberId: settings?.numberId ?? null,
        language: settings?.language ?? 'ar',
        status: 'draft',
        steps: [newStep('say', { title: t('calls.editor.greeting'), text: settings?.greeting ?? '' }), newStep('end', { text: t('calls.editor.goodbye') })],
      },
  )
  const [draft, setDraft] = useState(initial)
  const [selected, setSelected] = useState(() => Math.min(1, (flow?.steps.length ?? 2) - 1))
  const [attempted, setAttempted] = useState(params.get('activate') === '1')
  const [saving, setSaving] = useState(false)

  const guard = useUnsavedChanges(JSON.stringify(draft) !== JSON.stringify(initial) && !saving)
  const issues = flowIssues(draft)
  const count = issueCount(issues)
  const stepIssue = (index) => (attempted ? issues.steps.find((issue) => issue.index === index) : null)
  const step = draft.steps[selected]
  const fieldOptions = [...(settings?.fields ?? [])]
  if (step?.field && !fieldOptions.some((field) => field.id === step.field)) {
    fieldOptions.push({ id: step.field, label: fieldLabel(step.field, calls.fields) })
  }
  const labelOf = (fieldId) => fieldLabel(fieldId, settings?.fields ?? [], calls.fields)

  const set = (changes) => setDraft((current) => ({ ...current, ...changes }))
  const setSteps = (update) => setDraft((current) => ({ ...current, steps: update(current.steps) }))
  const updateStep = (index, changes) => setSteps((list) => list.map((item, i) => (i === index ? { ...item, ...changes } : item)))

  const changeType = (type) => {
    const base = { type, field: undefined, required: undefined }
    updateStep(selected, type === 'ask' ? { ...base, field: '', required: true } : base)
  }

  const addStep = () => {
    const endIndex = draft.steps.at(-1)?.type === 'end' ? draft.steps.length - 1 : draft.steps.length
    setSteps((list) => [...list.slice(0, endIndex), newStep('ask'), ...list.slice(endIndex)])
    setSelected(endIndex)
  }

  const moveStep = (index, offset) => {
    const target = index + offset
    if (target < 0 || target >= draft.steps.length) return
    setSteps((list) => {
      const next = [...list]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setSelected(target)
  }

  const duplicateStep = (index) => {
    setSteps((list) => [...list.slice(0, index + 1), { ...list[index], id: crypto.randomUUID() }, ...list.slice(index + 1)])
    setSelected(index + 1)
  }

  const deleteStep = (index) => {
    if (draft.steps.length <= 1) return
    setSteps((list) => list.filter((_, i) => i !== index))
    setSelected((current) => Math.max(0, Math.min(current, draft.steps.length - 2)))
  }

  const stepTitle = (item) => {
    if (item.type === 'end') return t('calls.editor.endCall')
    if (item.type === 'ask') return item.field ? labelOf(item.field) : t('calls.editor.newQuestion')
    return item.title || t('calls.editor.message')
  }
  const stepText = (item, index) => {
    const issue = stepIssue(index)
    if (issue?.missingText) return t('calls.editor.errors.text')
    if (issue?.missingField) return t('calls.editor.errors.field')
    return item.type === 'ask' && item.field ? `${item.text} → ${t('calls.editor.savedAs', { field: labelOf(item.field) })}` : item.text
  }

  const save = async (status) => {
    const activating = status === 'active'
    if (activating && count) {
      setAttempted(true)
      const first = issues.steps[0]
      if (first) setSelected(first.index)
      return
    }
    setSaving(true)
    try {
      const steps = draft.steps.map((item) => (item.type === 'ask' ? { ...item, title: labelOf(item.field) } : item))
      const saved = await calls.saveFlow({ ...draft, steps, name: draft.name.trim() || t('calls.editor.untitled'), status })
      toast(t(activating ? (flow?.status === 'active' ? 'calls.editor.saved' : 'calls.editor.activated') : 'calls.editor.savedDraft', { name: saved.name }))
      guard.allow(() => navigate('/calls/flows'))
    } finally {
      setSaving(false)
    }
  }

  const issueSummary = () => {
    const parts = []
    if (issues.number) parts.push(t('calls.editor.issues.number'))
    if (issues.steps.length) parts.push(t('calls.editor.issues.steps', { count: issues.steps.length, steps: issues.steps.map((issue) => issue.index + 1).join(', ') }))
    return t('calls.editor.issues.title', { count, list: parts.join(` ${t('calls.flows.and')} `) })
  }

  const title = isNew ? draft.name.trim() || t('calls.editor.newTitle') : flow.name
  const isActive = flow?.status === 'active'

  return (
    <>
      <TopBar
        breadcrumb={callsBreadcrumb(t, [{ label: t('calls.flows.title'), to: '/calls/flows' }, { label: title }])}
        title={title}
        subtitle={t('calls.editor.subtitle')}
        actions={
          <>
            <Pill tone={FLOW_TONES[draft.status]} size="sm" dot>
              {t(`calls.flows.status.${draft.status}`)}
            </Pill>
            <Button size="lg" disabled={saving} onClick={() => save('draft')}>
              {t('calls.editor.saveDraft')}
            </Button>
            <Button variant="primary" size="lg" loading={saving} disabled={attempted && count > 0} onClick={() => save('active')}>
              {t(isActive ? 'calls.editor.saveChanges' : 'calls.editor.activate')}
            </Button>
          </>
        }
      />

      <div className="omni-call-editor">
        <section className="omni-calls__panel omni-call-editor__main" aria-label={t('calls.editor.steps')}>
          {isNew && (
            <FormField label={t('calls.editor.name')}>
              {(fieldId) => (
                <TextInput id={fieldId} dir="auto" value={draft.name} placeholder={t('calls.editor.untitled')} onChange={(event) => set({ name: event.target.value })} />
              )}
            </FormField>
          )}

          <div className="omni-call-form__row">
            <FormField label={t('calls.editor.number')} error={attempted && issues.number ? t('calls.editor.errors.number') : undefined}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  label={t('calls.editor.number')}
                  placeholder={t('calls.editor.chooseNumber')}
                  value={draft.numberId ?? ''}
                  onChange={(numberId) => set({ numberId })}
                  menuSize="lg"
                  options={numbers.map((item) => ({ value: item.id, label: `${item.name} · ${formatPhone(item.phone)}` }))}
                />
              )}
            </FormField>
            <FormField label={t('calls.editor.language')}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  label={t('calls.editor.language')}
                  value={draft.language}
                  onChange={(language) => set({ language })}
                  menuSize="lg"
                  options={LANGUAGES.map((code) => ({ value: code, label: t(`calls.languages.${code}`) }))}
                />
              )}
            </FormField>
          </div>

          <h2 className="omni-call-editor__label">{t('calls.editor.steps')}</h2>
          <ol className="omni-call-steps-list">
            {draft.steps.map((item, index) => (
              <li key={item.id} className={`omni-call-step ${index === selected ? 'is-selected' : ''} ${stepIssue(index) ? 'has-error' : ''}`}>
                <button type="button" className="omni-call-step__main" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  <span className="omni-call-step__no">{index + 1}</span>
                  <span className="omni-call-step__text">
                    <span className="omni-call-step__title">
                      <span className="omni-call-step__type">{t(`calls.editor.types.${item.type}`)}</span>
                      <bdi>{stepTitle(item)}</bdi>
                    </span>
                    <span className="omni-call-step__desc" dir="auto">
                      {stepText(item, index)}
                    </span>
                  </span>
                </button>
                <Menu
                  icon="more-vertical"
                  placement="auto"
                  label={t('calls.editor.stepMenu', { n: index + 1 })}
                  className="omni-call-step__menu"
                  items={[
                    ...(index > 0 ? [{ id: 'up', label: t('calls.editor.moveUp'), onSelect: () => moveStep(index, -1) }] : []),
                    ...(index < draft.steps.length - 1 ? [{ id: 'down', label: t('calls.editor.moveDown'), onSelect: () => moveStep(index, 1) }] : []),
                    { id: 'duplicate', label: t('calls.editor.duplicateStep'), onSelect: () => duplicateStep(index) },
                    ...(draft.steps.length > 1
                      ? [{ id: 'delete', divider: true, danger: true, label: t('calls.editor.deleteStep'), onSelect: () => deleteStep(index) }]
                      : []),
                  ]}
                />
              </li>
            ))}
          </ol>
          <button type="button" className="omni-call-add-step" onClick={addStep}>
            + {t('calls.editor.addStep')}
          </button>
        </section>

        <aside className="omni-calls__panel omni-call-editor__side" aria-label={t('calls.editor.stepDetails')}>
          {attempted && count > 0 && <Notice tone="danger">{issueSummary()}</Notice>}
          {step && (
            <>
              <h2 className="omni-call-editor__heading">{t('calls.editor.stepHeading', { n: selected + 1, type: t(`calls.editor.typesLong.${step.type}`) })}</h2>
              <FormField label={t('calls.editor.stepType')}>
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    label={t('calls.editor.stepType')}
                    value={step.type}
                    onChange={changeType}
                    menuSize="lg"
                    options={STEP_TYPES.map((type) => ({ value: type, label: t(`calls.editor.typesLong.${type}`) }))}
                  />
                )}
              </FormField>
              {step.type === 'say' && (
                <FormField label={t('calls.editor.stepName')}>
                  {(fieldId) => (
                    <TextInput id={fieldId} dir="auto" value={step.title} placeholder={t('calls.editor.message')} onChange={(event) => updateStep(selected, { title: event.target.value })} />
                  )}
                </FormField>
              )}
              <FormField label={t('calls.editor.agentSays')} error={stepIssue(selected)?.missingText ? t('calls.editor.errors.text') : undefined}>
                {(fieldId, describedBy) => (
                  <TextArea id={fieldId} aria-describedby={describedBy} rows={3} dir="auto" value={step.text} onChange={(event) => updateStep(selected, { text: event.target.value })} />
                )}
              </FormField>
              {step.type === 'ask' && (
                <>
                  <FormField
                    label={t('calls.editor.saveAs')}
                    hint={t('calls.editor.saveAsHint')}
                    error={stepIssue(selected)?.missingField ? t('calls.editor.errors.field') : undefined}
                  >
                    {(fieldId) => (
                      <Select
                        id={fieldId}
                        label={t('calls.editor.saveAs')}
                        placeholder={t('calls.editor.chooseField')}
                        value={step.field}
                        onChange={(field) => updateStep(selected, { field })}
                        menuSize="lg"
                        options={fieldOptions.map((field) => ({ value: field.id, label: field.label }))}
                      />
                    )}
                  </FormField>
                  <Switch label={t('calls.editor.required')} checked={Boolean(step.required)} onChange={(required) => updateStep(selected, { required })} />
                </>
              )}
              {draft.steps.length > 1 && (
                <button type="button" className="omni-call-editor__delete" onClick={() => deleteStep(selected)}>
                  {t('calls.editor.deleteStep')}
                </button>
              )}
            </>
          )}
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </>
  )
}

export default CallFlowEditorPage
