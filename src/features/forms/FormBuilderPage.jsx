// =============================================================
// <FormBuilderPage /> – Figma "WhatsApp forms — Create form (builder)"
//   /campaigns/forms/new · /campaigns/forms/:id/edit
//   <TopBar /> … / WhatsApp forms / Create form + Save draft · Save & sync with Meta
//   left:   "Add a field" – Short text · Long text · Phone number · Email ·
//           Dropdown · Single choice · Date
//   middle: Form name * · WhatsApp account * (W-05) · Fields · n (cards –
//           FieldCard) · + Add field (type menu – W-03) · Submit button text
//   right:  Preview in WhatsApp + status pill (Draft / Not synced / Synced –
//           W-06) · phone · "Preview is approximate…"
// Errors as in Figma "validation error" after the first Save & sync, which
// stays disabled until they're fixed (W-04). Save draft only needs a name.
// Saving an edited synced form makes it Not synced (W-06). Save & sync →
// back to the list and "Syncing with Meta" starts (W-07). Leaving with unsaved
// changes asks first (useUnsavedChanges).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Pill from '@/shared/components/Pill/Pill'
import Menu from '@/shared/components/Menu/Menu'
import Icon from '@/shared/components/Icon/Icon'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import FormField, { FieldError, FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { ListLoading } from '@/features/templates/components/ListParts'
import { templatesBreadcrumb } from '@/features/templates/templates.utils'
import FieldCard from './components/FieldCard'
import FormPhone from './components/FormPhone'
import { useFormsStore } from './formsStore'
import { FIELD_TYPES, NAME_MAX, STATUS_TONES, SUBMIT_MAX, emptyForm, findById, formErrors, hasErrors, newField } from './forms.utils'
import '@/features/templates/Templates.scss'
import './Forms.scss'

function FormBuilderPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const store = useFormsStore()
  const form = id ? findById(store.forms, id) : null
  const crumbs = templatesBreadcrumb(t, [{ label: t('forms.title'), to: '/campaigns/forms' }])

  if (!store.ready || (id && !form)) {
    return (
      <div className="omni-assets">
        <TopBar breadcrumb={crumbs} title={t('forms.title')} />
        {!store.ready ? (
          <ListLoading error={store.error} onRetry={store.reload} title={t('forms.loading')} errorTitle={t('forms.loadError')} />
        ) : (
          <section className="omni-assets__card">
            <EmptyState icon="megaphone" title={t('forms.builder.notFound')} />
          </section>
        )}
      </div>
    )
  }

  return <Builder key={id ?? 'new'} form={form} />
}

function Builder({ form }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const store = useFormsStore()
  const isNew = !form

  const [initial] = useState(() => form ?? emptyForm(store.accounts[0]?.id, t('forms.builder.submitDefault')))
  const [draft, setDraft] = useState(initial)
  const [openId, setOpenId] = useState(null)
  const [attempt, setAttempt] = useState(null) // null | 'draft' | 'sync'
  const [saving, setSaving] = useState(null)
  const [drag, setDrag] = useState({ from: null, over: null })

  const errors = attempt ? formErrors(draft, { draft: attempt === 'draft' }) : {}
  const blocked = attempt === 'sync' && hasErrors(errors)
  const status = isNew ? 'draft' : draft.status
  const guard = useUnsavedChanges(JSON.stringify(draft) !== JSON.stringify(initial) && !saving)

  const set = (changes) => setDraft((current) => ({ ...current, ...changes }))
  const setFields = (update) => setDraft((current) => ({ ...current, fields: update(current.fields) }))
  const updateField = (fieldId, changes) => setFields((list) => list.map((item) => (item.id === fieldId ? { ...item, ...changes } : item)))

  const addField = (type) => {
    const item = newField(type)
    setFields((list) => [...list, item])
    setOpenId(item.id)
  }

  const moveField = (from, to) => {
    if (from === to || from === null || to === null) return
    setFields((list) => {
      const next = [...list]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
  }

  const removeField = (fieldId) => {
    setFields((list) => list.filter((item) => item.id !== fieldId))
    setOpenId(null)
  }

  const save = async (mode) => {
    const found = formErrors(draft, { draft: mode === 'draft' })
    if (hasErrors(found)) {
      setAttempt(mode)
      return
    }
    setSaving(mode)
    try {
      const saved = await store.saveForm({ ...draft, name: draft.name.trim(), submitLabel: draft.submitLabel.trim(), status: 'notSynced' })
      guard.allow(() => navigate('/campaigns/forms'))
      if (mode === 'sync') store.startSync(saved)
      else toast(t('forms.builder.draftSaved', { name: saved.name }))
    } finally {
      setSaving(null)
    }
  }

  const title = t(isNew ? 'forms.builder.createTitle' : 'forms.builder.editTitle')

  return (
    <div className="omni-assets">
      <TopBar
        breadcrumb={templatesBreadcrumb(t, [{ label: t('forms.title'), to: '/campaigns/forms' }, { label: title }])}
        title={title}
        subtitle={t('forms.builder.subtitle')}
        actions={
          <>
            <Button size="lg" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => save('draft')}>
              {t('forms.builder.saveDraft')}
            </Button>
            <Button variant="primary" size="lg" loading={saving === 'sync'} disabled={blocked || saving === 'draft'} onClick={() => save('sync')}>
              {t('forms.builder.saveSync')}
            </Button>
          </>
        }
      />

      <div className="omni-form-builder">
        <aside className="omni-assets__panel omni-form-builder__types" aria-labelledby="form-add-field">
          <h2 id="form-add-field" className="omni-form-builder__heading">
            {t('forms.builder.addField')}
          </h2>
          <ul className="omni-form-builder__type-list">
            {FIELD_TYPES.map((type) => (
              <li key={type}>
                <button type="button" className="omni-form-builder__type" onClick={() => addField(type)}>
                  <Icon name="plus" size={12} />
                  {t(`forms.types.${type}`)}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="omni-assets__panel omni-form-builder__main" aria-label={title}>
          <div className="omni-assets__row">
            <FormField label={t('forms.builder.name')} required error={errors.name ? t('forms.builder.errors.nameRequired') : undefined}>
              {(fieldId, describedBy) => (
                <TextInput
                  id={fieldId}
                  dir="auto"
                  value={draft.name}
                  maxLength={NAME_MAX}
                  placeholder={t('forms.builder.namePlaceholder')}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={describedBy}
                  onChange={(event) => set({ name: event.target.value })}
                />
              )}
            </FormField>
            <FormField label={t('forms.builder.account')} required error={errors.account ? t('forms.builder.errors.accountRequired') : undefined}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  label={t('forms.builder.account')}
                  placeholder={t('forms.builder.chooseAccount')}
                  value={draft.accountId}
                  onChange={(accountId) => set({ accountId })}
                  menuSize="lg"
                  options={store.accounts.map((account) => ({ value: account.id, label: account.name, prefix: <PlatformMark platform="whatsapp" variant="social" size={15} /> }))}
                />
              )}
            </FormField>
          </div>

          <div className="omni-form-builder__fields">
            <FieldLabel as="h2">{t('forms.builder.fields', { count: draft.fields.length })}</FieldLabel>
            {draft.fields.length > 0 && (
              <ol className="omni-form-builder__field-list">
                {draft.fields.map((item, index) => (
                  <FieldCard
                    key={item.id}
                    field={item}
                    index={index}
                    count={draft.fields.length}
                    error={errors.fieldErrors?.[item.id]}
                    open={openId === item.id}
                    dragging={drag.from === index}
                    dropTarget={drag.from !== null && drag.over === index && drag.from !== index}
                    onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))}
                    onChange={(changes) => updateField(item.id, changes)}
                    onRemove={() => removeField(item.id)}
                    onMove={moveField}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', String(index))
                      const card = event.currentTarget.closest('li')
                      if (card) event.dataTransfer.setDragImage(card, 20, 20)
                      setDrag({ from: index, over: index })
                    }}
                    onDragEnd={() => setDrag({ from: null, over: null })}
                    dropProps={{
                      onDragOver: (event) => {
                        if (drag.from === null) return
                        event.preventDefault()
                        if (drag.over !== index) setDrag((current) => ({ ...current, over: index }))
                      },
                      onDrop: (event) => {
                        event.preventDefault()
                        moveField(drag.from, index)
                        setDrag({ from: null, over: null })
                      },
                    }}
                  />
                ))}
              </ol>
            )}
            {errors.fields && <FieldError>{t('forms.builder.errors.fieldsRequired')}</FieldError>}

            <Menu
              className="omni-form-builder__add"
              align="start"
              placement="auto"
              label={t('forms.builder.addFieldButton')}
              trigger={
                <>
                  <Icon name="plus" size={12} />
                  {t('forms.builder.addFieldButton')}
                </>
              }
              items={FIELD_TYPES.map((type) => ({ id: type, label: t(`forms.types.${type}`), onSelect: () => addField(type) }))}
            />
          </div>

          <FormField className="omni-form-builder__submit" label={t('forms.builder.submitText')} required error={errors.submit ? t('forms.builder.errors.submitRequired') : undefined}>
            {(fieldId, describedBy) => (
              <TextInput id={fieldId} dir="auto" value={draft.submitLabel} maxLength={SUBMIT_MAX} aria-describedby={describedBy} onChange={(event) => set({ submitLabel: event.target.value })} />
            )}
          </FormField>
        </section>

        <aside className="omni-assets__panel omni-form-builder__preview" aria-labelledby="form-preview-title">
          <header className="omni-template-preview__header">
            <h2 id="form-preview-title">{t('forms.preview.title')}</h2>
            <Pill tone={STATUS_TONES[status]} size="sm" dot>
              {t(`forms.status.${status}`)}
            </Pill>
          </header>
          <FormPhone form={draft} />
          <p className="omni-form-builder__note">{t('forms.preview.note')}</p>
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default FormBuilderPage
