// =============================================================
// <TemplateEditorPage /> – Figma "Message templates — Create template (editor)"
//   /campaigns/templates/new            (?from=<id> → duplicate, M-05)
//   /campaigns/templates/:id/edit       (Edit · Edit & resubmit)
//   <TopBar /> … / Message templates / Create template + Save draft · Submit for review
//   left card: Template name * (13/512) · Category * | Language * · WhatsApp account *
//     hint · Header None/Text/Image/Document · Header text (24/60) or Upload
//     sample (M-09) · Body * (+ Add variable, 82/1024) · Sample values ·
//     Footer (optional, 11/60) · Button (optional – presets, M-10)
//   right card: Preview + status pill · WhatsApp preview
// Errors as in Figma "validation error": shown after the first Submit, and
// Submit stays disabled until they are fixed (project rule). Save draft only
// needs a valid name (M-13). Submit → Pending, back to the list with a toast
// and the row highlighted (M-08, S-07). Leaving with unsaved changes asks
// first (useUnsavedChanges).
// =============================================================
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Pill from '@/shared/components/Pill/Pill'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import FormField, { FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { ListLoading } from './components/ListParts'
import BodyEditor from './components/BodyEditor'
import TemplatePhone from './components/TemplatePhone'
import { useTemplatesStore } from './templatesStore'
import {
  BUTTONS,
  CATEGORIES,
  HEADER_TYPES,
  LANGUAGES,
  LIMITS,
  STATUS_TONES,
  copyTemplate,
  emptyTemplate,
  findById,
  hasErrors,
  templateErrors,
  templatesBreadcrumb,
  variablesOf,
} from './templates.utils'
import './Templates.scss'

function TemplateEditorPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [params] = useSearchParams()
  const store = useTemplatesStore()
  const isNew = !id
  const template = isNew ? null : findById(store.templates, id)
  const source = isNew && params.get('from') ? findById(store.templates, params.get('from')) : null
  const crumbs = templatesBreadcrumb(t, [{ label: t('templates.title'), to: '/campaigns/templates' }])

  if (!store.ready || (!isNew && !template)) {
    return (
      <div className="omni-assets">
        <TopBar breadcrumb={crumbs} title={t('templates.title')} />
        {!store.ready ? (
          <ListLoading error={store.error} onRetry={store.reload} title={t('templates.loading')} errorTitle={t('templates.loadError')} />
        ) : (
          <section className="omni-assets__card">
            <EmptyState icon="megaphone" title={t('templates.editor.notFound')} />
          </section>
        )}
      </div>
    )
  }

  return <Editor key={id ?? `new-${source?.id ?? ''}`} template={template} source={source} />
}

function Editor({ template, source }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const store = useTemplatesStore()
  const fileRef = useRef(null)
  const isNew = !template

  const [initial] = useState(() => template ?? (source ? copyTemplate(source) : emptyTemplate(store.accounts[0]?.id)))
  const [draft, setDraft] = useState(initial)
  const [attempt, setAttempt] = useState(null) // null | 'draft' | 'submit'
  const [saving, setSaving] = useState(null)

  const errors = attempt ? templateErrors(draft, { draft: attempt === 'draft' }) : {}
  const blocked = attempt === 'submit' && hasErrors(errors)
  const variables = variablesOf(draft.body)
  const guard = useUnsavedChanges(JSON.stringify(draft) !== JSON.stringify(initial) && !saving)

  const set = (changes) => setDraft((current) => ({ ...current, ...changes }))
  const setHeader = (changes) => setDraft((current) => ({ ...current, header: { ...current.header, ...changes } }))
  const setSample = (number, value) => setDraft((current) => ({ ...current, samples: { ...current.samples, [number]: value } }))

  const save = async (mode) => {
    const found = templateErrors(draft, { draft: mode === 'draft' })
    if (hasErrors(found)) {
      setAttempt(mode)
      return
    }
    setSaving(mode)
    try {
      // Keep only the samples of variables that are still in the body
      const samples = Object.fromEntries(variables.map((number) => [number, draft.samples[number] ?? '']))
      const saved = await store.saveTemplate({ ...draft, name: draft.name.trim(), samples, status: mode === 'draft' ? 'draft' : 'pending' })
      store.highlight(saved.id)
      if (mode === 'draft') {
        toast(t('templates.editor.draftSaved', { name: saved.name }))
      } else {
        toast(t('templates.editor.submittedTitle'), { tone: 'dark', description: t('templates.editor.submittedText', { name: saved.name }) })
      }
      guard.allow(() => navigate('/campaigns/templates'))
    } finally {
      setSaving(null)
    }
  }

  const title = t(isNew ? 'templates.editor.createTitle' : 'templates.editor.editTitle')
  const counter = (value, max) => (
    <span dir="ltr">
      {value.length}/{max}
    </span>
  )

  return (
    <div className="omni-assets">
      <TopBar
        breadcrumb={templatesBreadcrumb(t, [{ label: t('templates.title'), to: '/campaigns/templates' }, { label: title }])}
        title={title}
        subtitle={t('templates.editor.subtitle')}
        actions={
          <>
            <Button size="lg" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => save('draft')}>
              {t('templates.editor.saveDraft')}
            </Button>
            <Button variant="primary" size="lg" loading={saving === 'submit'} disabled={blocked || saving === 'draft'} onClick={() => save('submit')}>
              {t('templates.editor.submit')}
            </Button>
          </>
        }
      />

      <div className="omni-template-editor">
        <section className="omni-assets__panel omni-template-form" aria-label={title}>
          <div className="omni-assets__row">
            <FormField label={t('templates.editor.name')} required error={errors.name ? t(`templates.editor.errors.${errors.name}`) : undefined}>
              {(fieldId, describedBy) => (
                <TextInput
                  id={fieldId}
                  dir="ltr"
                  value={draft.name}
                  maxLength={LIMITS.name}
                  placeholder="order_shipped"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={describedBy}
                  onChange={(event) => set({ name: event.target.value })}
                  suffix={counter(draft.name, LIMITS.name)}
                />
              )}
            </FormField>
            <FormField label={t('templates.editor.category')} required>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  label={t('templates.editor.category')}
                  value={draft.category}
                  onChange={(category) => set({ category })}
                  menuSize="lg"
                  options={CATEGORIES.map((key) => ({ value: key, label: t(`templates.categories.${key}`) }))}
                />
              )}
            </FormField>
          </div>

          <div className="omni-template-form__group">
            <div className="omni-assets__row">
              <FormField label={t('templates.editor.language')} required>
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    label={t('templates.editor.language')}
                    value={draft.language}
                    onChange={(language) => set({ language })}
                    menuSize="lg"
                    options={LANGUAGES.map((key) => ({ value: key, label: t(`templates.languages.${key}`) }))}
                  />
                )}
              </FormField>
              <FormField label={t('templates.editor.account')} required error={errors.account ? t('templates.editor.errors.accountRequired') : undefined}>
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    label={t('templates.editor.account')}
                    placeholder={t('templates.editor.chooseAccount')}
                    value={draft.accountId}
                    onChange={(accountId) => set({ accountId })}
                    menuSize="lg"
                    options={store.accounts.map((account) => ({ value: account.id, label: account.name, prefix: <PlatformMark platform="whatsapp" variant="social" size={15} /> }))}
                  />
                )}
              </FormField>
            </div>
            <p className="omni-template-form__hint">{t('templates.editor.accountHint')}</p>
          </div>

          <div className="omni-template-form__group" role="radiogroup" aria-labelledby="template-header-label">
            <FieldLabel id="template-header-label">{t('templates.editor.header')}</FieldLabel>
            <div className="omni-option-chips">
              {HEADER_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={draft.header.type === type}
                  className={`omni-option-chip ${draft.header.type === type ? 'is-active' : ''}`}
                  onClick={() => setHeader({ type })}
                >
                  {t(`templates.headerTypes.${type}`)}
                </button>
              ))}
            </div>
          </div>

          {draft.header.type === 'text' && (
            <FormField label={t('templates.editor.headerText')} error={errors.header ? t(`templates.editor.errors.${errors.header}`) : undefined}>
              {(fieldId, describedBy) => (
                <TextInput
                  id={fieldId}
                  dir="auto"
                  value={draft.header.text}
                  maxLength={LIMITS.header}
                  aria-describedby={describedBy}
                  onChange={(event) => setHeader({ text: event.target.value })}
                  suffix={counter(draft.header.text, LIMITS.header)}
                />
              )}
            </FormField>
          )}

          {(draft.header.type === 'image' || draft.header.type === 'document') && (
            <div className={`omni-field ${errors.header ? 'has-error' : ''}`}>
              <FieldLabel>{t(`templates.editor.${draft.header.type}Sample`)}</FieldLabel>
              <div className="omni-template-upload">
                <Button size="sm" icon="paperclip" onClick={() => fileRef.current?.click()}>
                  {t(draft.header.file ? 'templates.editor.replaceFile' : 'templates.editor.uploadSample')}
                </Button>
                <span className="omni-template-upload__name">
                  {draft.header.file ? <bdi>{draft.header.file}</bdi> : t(`templates.editor.${draft.header.type}Hint`)}
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept={draft.header.type === 'image' ? 'image/png,image/jpeg' : 'application/pdf'}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) setHeader({ file: file.name })
                    event.target.value = ''
                  }}
                />
              </div>
              {errors.header && <p className="omni-field__hint" role="alert">{t(`templates.editor.errors.${errors.header}`)}</p>}
            </div>
          )}

          <FormField label={t('templates.editor.body')} required error={errors.body ? t('templates.editor.errors.bodyRequired') : undefined}>
            {(fieldId, describedBy) => (
              <BodyEditor id={fieldId} dir="auto" value={draft.body} maxLength={LIMITS.body} invalid={Boolean(errors.body)} describedBy={describedBy} onChange={(body) => set({ body })} />
            )}
          </FormField>

          {variables.length > 0 && (
            <fieldset className={`omni-template-samples ${errors.samples ? 'has-error' : ''}`}>
              <legend className="omni-template-samples__title">{t('templates.editor.samplesTitle')}</legend>
              {variables.map((number) => {
                const missing = errors.samples?.includes(number)
                return (
                  <label key={number} className="omni-template-samples__row">
                    <span className="omni-template-samples__token" dir="ltr">{`{{${number}}}`}</span>
                    <TextInput
                      className={missing ? 'is-invalid' : ''}
                      dir="auto"
                      value={draft.samples[number] ?? ''}
                      placeholder={t('templates.editor.samplePlaceholder')}
                      aria-invalid={missing || undefined}
                      onChange={(event) => setSample(number, event.target.value)}
                    />
                  </label>
                )
              })}
              {errors.samples && (
                <p className="omni-field__hint omni-template-samples__error" role="alert">
                  {t('templates.editor.errors.samples')}
                </p>
              )}
            </fieldset>
          )}

          <div className="omni-assets__row">
            <FormField label={t('templates.editor.footer')} optional={t('templates.editor.optional')}>
              {(fieldId) => (
                <TextInput id={fieldId} dir="auto" value={draft.footer} maxLength={LIMITS.footer} onChange={(event) => set({ footer: event.target.value })} suffix={counter(draft.footer, LIMITS.footer)} />
              )}
            </FormField>
            <FormField label={t('templates.editor.button')} optional={t('templates.editor.optional')}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  label={t('templates.editor.button')}
                  value={draft.button}
                  onChange={(button) => set({ button })}
                  menuSize="lg"
                  options={BUTTONS.map((key) => ({ value: key, label: t(`templates.buttons.${key}.option`) }))}
                />
              )}
            </FormField>
          </div>
        </section>

        <aside className="omni-assets__panel omni-template-preview" aria-label={t('templates.preview.title')}>
          <header className="omni-template-preview__header">
            <h2>{t('templates.preview.title')}</h2>
            <Pill tone={STATUS_TONES[draft.status]} size="sm" dot>
              {t(`templates.status.${draft.status}`)}
            </Pill>
          </header>
          <TemplatePhone template={draft} />
        </aside>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default TemplateEditorPage
