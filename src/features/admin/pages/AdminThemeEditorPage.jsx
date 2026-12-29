// =============================================================
// Admin theme editor – /admin/settings/appearance/new and /:id/edit
// (Figma "Edit theme — Default / Loading / Color picker / Unsaved / Error /
// Discard changes / Saved / Protected / Save as new theme / Theme created",
// "Preview — Workspace / Website")
//   <TopBar /> Admin / Settings / Appearance / Edit theme
//     [←] Sunset · Edit theme       (• Unsaved changes) [Cancel] [Save changes]
//   (protected) blue banner "Default theme is protected" + [Save as new theme]
//   left:  Details (name *, Mode light | dark, description) · Colors (6) ·
//          Typography (font, base size) · Shape (corner radius, shadows)
//   right: <ThemePreview /> (sticky)
// Mode picks which half of themeData (_light / _dark) the colours edit
// (GAP-E03). Save changes → rename-theme when the name / description changed,
// update-theme when themeData changed (GAP-E02) → "Theme saved" toast.
// New: copy of the active theme, created on Save (create-theme + update-theme,
// GAP-E10). Protected: Save as new theme → name dialog → create-theme from it
// + update-theme → the new theme's editor + "Theme created" (GAP-E12).
// Save is enabled once something changed and nothing is invalid.
// Leaving with unsaved changes asks first ("Discard changes?").
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { FieldError, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import Select from '@/shared/components/Select/Select'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { saveBrandTheme } from '@/shared/theme/brandTheme'
import { requestErrorKey } from '@/features/auth/auth.errors'
import ColorField from '../components/ColorField'
import ThemePreview from '../components/ThemePreview'
import {
  COLOR_FIELDS,
  RADIUS_OPTIONS,
  SHADOW_OPTIONS,
  SIZE_OPTIONS,
  applyColor,
  applyFont,
  applyRadius,
  applyShadow,
  fontName,
  fontOptions,
  hasName,
  isHex,
  readColors,
  readRadius,
  readShadow,
  withoutStamp,
} from '../appearance.utils'
import { ADMIN_ROUTES, editThemePath } from '../admin.routes'
import { createTheme, getTheme, listThemes, renameTheme, updateTheme } from '../admin.api'

// get-theme, or nothing until the id is known
const loadThemeData = ({ id }, options) => (id ? getTheme({ id }, options) : Promise.resolve(null))

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

function nameError(themes, name, exceptId) {
  if (!name.trim()) return 'nameRequired'
  if (hasName(themes, name, exceptId)) return 'nameTaken'
  return null
}

function EditorFrame({ title, onBack, actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview omni-admin-theme-editor" aria-busy={busy || undefined}>
      <TopBar
        className="omni-admin-plan-editor__topbar"
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.appearance'), to: ADMIN_ROUTES.appearance }, { label: t('admin.appearance.editor.crumb') }]}
        title={
          <>
            <Button size="md" icon="arrow-left" iconOnly label={t('admin.appearance.editor.back')} className="omni-admin-plan-editor__back" onClick={onBack} />
            <bdi>{title}</bdi>
          </>
        }
        subtitle={t('admin.appearance.editor.subtitle')}
        actions={actions}
      />
      {children}
    </div>
  )
}

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

function EditorSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-theme-editor__body">
      <p className="visually-hidden" role="status">
        {t('admin.appearance.editor.loading')}
      </p>
      <div className="omni-admin-theme-editor__form" aria-hidden="true">
        {[3, 6, 2, 2].map((fields, index) => (
          <Panel key={index} className="omni-admin-card omni-admin-theme-editor__card">
            <Bone className="omni-admin-bone--name" />
            <div className="omni-admin-theme-editor__grid">
              {Array.from({ length: fields }, (_, field) => (
                <span key={field} className="omni-admin-theme-editor__bone-field">
                  <Bone className="omni-admin-bone--detail" />
                  <Bone className="omni-admin-theme-editor__bone-input" />
                </span>
              ))}
            </div>
          </Panel>
        ))}
      </div>
      <Panel className="omni-admin-card omni-admin-theme-editor__card omni-admin-preview" aria-hidden="true">
        <Bone className="omni-admin-bone--name" />
        <Bone className="omni-admin-bone--chart" />
      </Panel>
    </div>
  )
}

// "Save as new theme" (protected theme) – name, taken-name check (GAP-E11/E12)
function SaveAsNewDialog({ initialName, themes, busy, error, onSubmit, onClose }) {
  const { t } = useTranslation()
  const [name, setName] = useState(initialName)
  const problem = nameError(themes, name)
  // "Required" waits for the first edit; a taken name shows at once (Figma)
  const shown = problem && (problem === 'nameTaken' || name !== initialName)

  return (
    <Modal
      size="sm"
      variant="plain"
      title={t('admin.appearance.saveAsNew.title')}
      subtitle={t('admin.appearance.saveAsNew.text')}
      onClose={busy ? () => {} : onClose}
      onSubmit={() => !problem && onSubmit(name.trim())}
      className="omni-admin-dialog"
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="primary" loading={busy} disabled={Boolean(problem)}>
            {t('admin.appearance.saveAsNew.submit')}
          </Button>
        </>
      }
    >
      <FormField
        label={t('admin.appearance.fields.name')}
        required
        className="omni-admin-theme-editor__dialog-field"
        error={
          shown && (
            <>
              <Icon name="alert-circle" size={13} />
              {t(`admin.appearance.errors.${problem}`)}
            </>
          )
        }
      >
        {(id, describedBy) => (
          <TextInput id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={shown ? true : undefined} value={name} onChange={(event) => setName(event.target.value)} />
        )}
      </FormField>
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

function ThemeEditor({ theme, themes, initial, cloneFromId, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const errorText = useErrorText()
  const isNew = !theme
  const isProtected = Boolean(theme?.isProtected)
  const [values, setValues] = useState(initial)
  const [mode, setMode] = useState('light')
  // Colour text being typed, by "<field>_<mode>" – kept until it is a valid hex
  const [drafts, setDrafts] = useState({})
  const [nameTouched, setNameTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [savingAs, setSavingAs] = useState(false)

  const dataChanged = JSON.stringify(values.themeData) !== JSON.stringify(initial.themeData)
  const detailsChanged = values.name !== initial.name || values.description !== initial.description
  const dirty = dataChanged || detailsChanged || Object.keys(drafts).length > 0
  const guard = useUnsavedChanges(dirty && !busy)

  const colors = readColors(values.themeData, mode)
  const colorErrors = Object.fromEntries(Object.entries(drafts).filter(([, text]) => !isHex(text)))
  // The protected theme keeps its name: it is only saved as a copy
  const nameProblem = isProtected ? null : nameError(themes, values.name, theme?.id ?? null)
  const invalid = Boolean(nameProblem) || Object.keys(colorErrors).length > 0
  const title = values.name.trim() || t('admin.appearance.editor.untitled')
  const discardName = initial.name.trim() || t('admin.appearance.editor.untitled')

  const setData = (update) => setValues((current) => ({ ...current, themeData: update(current.themeData) }))

  const changeColor = (field) => (text) => {
    const key = `${field}_${mode}`
    if (isHex(text)) {
      setDrafts((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
      setData((data) => applyColor(data, field, mode, text.toUpperCase()))
    } else {
      setDrafts((current) => ({ ...current, [key]: text }))
    }
  }

  // Invalid text of the other mode would block Save unseen – drop it
  const switchMode = (next) => {
    setDrafts({})
    setMode(next)
  }

  const backToList = () => navigate(ADMIN_ROUTES.appearance)

  const fail = (problem) => {
    setSaveError(errorText(problem))
    setBusy(false)
  }

  // New theme (or a copy of the protected one): create, then send the edits
  const create = async ({ name, from }) => {
    const created = await createTheme({ cloneFromId: from, name, description: values.description.trim() })
    if (dataChanged) await updateTheme({ id: created.id, themeData: values.themeData })
    guard.allow(() => navigate(editThemePath(created.id), { replace: true }))
    toast(t('admin.appearance.created.title'), { description: t('admin.appearance.created.text', { name }) })
  }

  const save = async () => {
    if (invalid || !dirty) return
    setBusy(true)
    setSaveError(null)
    try {
      if (isNew) {
        await create({ name: values.name.trim(), from: cloneFromId })
        return
      }
      const next = { ...values, name: values.name.trim(), description: values.description.trim() }
      if (detailsChanged) await renameTheme({ id: theme.id, name: next.name, description: next.description })
      if (dataChanged) await updateTheme({ id: theme.id, themeData: next.themeData })
      // Edits to this admin's active theme show right away
      if (dataChanged && theme.isActive) saveBrandTheme('admin', next.themeData)
      toast(t('admin.appearance.saved.title'), { description: t('admin.appearance.saved.text', { name: next.name }) })
      onSaved(next)
    } catch (problem) {
      fail(problem)
    }
  }

  const saveAsNew = async (name) => {
    setBusy(true)
    setSaveError(null)
    try {
      await create({ name, from: theme.id })
    } catch (problem) {
      fail(problem)
    }
  }

  const colorValue = (field) => drafts[`${field}_${mode}`] ?? colors[field]
  const font = fontName(values.themeData.font_family)
  const size = Number(values.themeData.font_size_base) || 14

  return (
    <EditorFrame
      title={title}
      onBack={backToList}
      actions={
        <>
          {dirty && (
            <Pill tone="amber" dot>
              {t('admin.appearance.editor.unsaved')}
            </Pill>
          )}
          <Button size="lg" disabled={busy} onClick={backToList}>
            {t('common.cancel')}
          </Button>
          {isProtected ? (
            <Button variant="primary" size="lg" disabled={!dirty || invalid || busy} onClick={() => setSavingAs(true)}>
              {t('admin.appearance.saveAsNew.button')}
            </Button>
          ) : (
            <Button variant="primary" size="lg" loading={busy} disabled={!dirty || invalid} onClick={save}>
              {t('admin.whatsapp.save')}
            </Button>
          )}
        </>
      }
    >
      {isProtected && (
        <Notice tone="info" icon="info" title={t('admin.appearance.protectedNotice.title')} className="omni-admin-alert omni-admin-theme-editor__notice">
          {t('admin.appearance.protectedNotice.text')}
        </Notice>
      )}
      {saveError && !savingAs && (
        <Notice tone="danger" icon="alert-circle" title={t('admin.appearance.errors.saveTitle')} className="omni-admin-alert">
          {saveError}
        </Notice>
      )}

      <div className="omni-admin-theme-editor__body">
        <div className="omni-admin-theme-editor__form">
          <Panel className="omni-admin-card omni-admin-theme-editor__card">
            <h2 className="omni-admin-plan-form__title">{t('admin.appearance.sections.details')}</h2>
            <div className="omni-admin-theme-editor__details">
              <FormField
                label={t('admin.appearance.fields.name')}
                required
                error={
                  nameProblem && (nameTouched || nameProblem === 'nameTaken') && (
                    <>
                      <Icon name="alert-circle" size={13} />
                      {t(`admin.appearance.errors.${nameProblem}`)}
                    </>
                  )
                }
              >
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    autoComplete="off"
                    placeholder={t('admin.appearance.fields.namePlaceholder')}
                    aria-describedby={describedBy}
                    aria-invalid={nameProblem && (nameTouched || nameProblem === 'nameTaken') ? true : undefined}
                    value={values.name}
                    onChange={(event) => {
                      setNameTouched(true)
                      setValues((current) => ({ ...current, name: event.target.value }))
                    }}
                    onBlur={() => setNameTouched(true)}
                  />
                )}
              </FormField>
              <div className="omni-field">
                <span className="omni-field__label">{t('admin.appearance.fields.mode')}</span>
                <SegmentedTabs
                  label={t('admin.appearance.fields.mode')}
                  value={mode}
                  items={['light', 'dark'].map((id) => ({ value: id, label: t(`admin.appearance.modes.${id}`) }))}
                  onChange={switchMode}
                />
              </div>
            </div>
            <FormField label={t('admin.appearance.fields.description')}>
              {(id) => (
                <TextInput id={id} autoComplete="off" value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} />
              )}
            </FormField>
          </Panel>

          <Panel className="omni-admin-card omni-admin-theme-editor__card">
            <h2 className="omni-admin-plan-form__title">{t('admin.appearance.sections.colors')}</h2>
            <div className="omni-admin-theme-editor__grid">
              {COLOR_FIELDS.map((field) => (
                <ColorField
                  key={`${field}_${mode}`}
                  label={t(`admin.appearance.colors.${field}`)}
                  value={colorValue(field)}
                  error={
                    colorErrors[`${field}_${mode}`] !== undefined && (
                      <>
                        <Icon name="alert-circle" size={13} />
                        {t('admin.appearance.errors.hex')}
                      </>
                    )
                  }
                  onChange={changeColor(field)}
                />
              ))}
            </div>
          </Panel>

          <Panel className="omni-admin-card omni-admin-theme-editor__card">
            <h2 className="omni-admin-plan-form__title">{t('admin.appearance.sections.typography')}</h2>
            <div className="omni-admin-theme-editor__grid">
              <FormField label={t('admin.appearance.fields.font')}>
                {(id) => (
                  <Select id={id} label={t('admin.appearance.fields.font')} value={font} options={fontOptions(font)} onChange={(name) => setData((data) => applyFont(data, name))} />
                )}
              </FormField>
              <FormField label={t('admin.appearance.fields.size')}>
                {(id) => (
                  <Select
                    id={id}
                    label={t('admin.appearance.fields.size')}
                    value={size}
                    options={(SIZE_OPTIONS.includes(size) ? SIZE_OPTIONS : [...SIZE_OPTIONS, size].sort((a, b) => a - b)).map((value) => ({ value, label: `${value} px` }))}
                    onChange={(value) => setData((data) => ({ ...data, font_size_base: value }))}
                  />
                )}
              </FormField>
            </div>
          </Panel>

          <Panel className="omni-admin-card omni-admin-theme-editor__card">
            <h2 className="omni-admin-plan-form__title">{t('admin.appearance.sections.shape')}</h2>
            <div className="omni-field">
              <span className="omni-field__label">{t('admin.appearance.fields.radius')}</span>
              <SegmentedTabs
                label={t('admin.appearance.fields.radius')}
                value={readRadius(values.themeData)}
                items={RADIUS_OPTIONS.map((id) => ({ value: id, label: t(`admin.appearance.radius.${id}`) }))}
                onChange={(option) => setData((data) => applyRadius(data, option))}
              />
            </div>
            <div className="omni-field">
              <span className="omni-field__label">{t('admin.appearance.fields.shadows')}</span>
              <SegmentedTabs
                label={t('admin.appearance.fields.shadows')}
                value={readShadow(values.themeData)}
                items={SHADOW_OPTIONS.map((id) => ({ value: id, label: t(`admin.appearance.shadows.${id}`) }))}
                onChange={(option) => setData((data) => applyShadow(data, option))}
              />
            </div>
          </Panel>
        </div>

        <div className="omni-admin-theme-editor__side">
          <ThemePreview
            colors={Object.fromEntries(COLOR_FIELDS.map((field) => [field, isHex(colorValue(field)) ? colorValue(field) : colors[field]]))}
            font={values.themeData.font_family}
            size={size}
            radius={Number(values.themeData.card?.borderRadius ?? 8)}
            shadow={values.themeData.card?.boxShadow ?? 'none'}
          />
        </div>
      </div>

      {savingAs && (
        <SaveAsNewDialog
          initialName={t('admin.appearance.saveAsNew.defaultName', { name: values.name.trim() || theme.name })}
          themes={themes}
          busy={busy}
          error={saveError}
          onSubmit={saveAsNew}
          onClose={() => {
            setSavingAs(false)
            setSaveError(null)
          }}
        />
      )}
      {guard.blocked && (
        <UnsavedChangesDialog
          title={t('admin.appearance.discard.title')}
          description={isNew ? t('admin.appearance.discard.textNew') : t('admin.appearance.discard.text', { name: discardName })}
          onStay={guard.stay}
          onDiscard={guard.leave}
        />
      )}
    </EditorFrame>
  )
}

function AdminThemeEditorPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams()
  const isNew = id === undefined
  const list = useApiData(listThemes)
  const themes = list.data ?? []
  const theme = isNew ? null : themes.find((item) => item.id === id)
  // New themes start from the active one (GAP-E10)
  const sourceId = isNew ? (themes.find((item) => item.isActive) ?? themes.find((item) => item.id === 'default') ?? themes[0])?.id : id
  const data = useApiData(loadThemeData, { id: list.data ? (sourceId ?? null) : null })
  // The last saved values – newer than the loaded ones after a save
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)

  const error = list.error || data.error
  const reload = () => (list.error ? list.reload() : data.reload())
  const back = () => navigate(ADMIN_ROUTES.appearance)

  // Unknown id, or nothing to start a new theme from → back to the list
  if (list.data && (isNew ? !sourceId : !theme)) return <Navigate to={ADMIN_ROUTES.appearance} replace />

  if (!list.data || !data.data) {
    return (
      <EditorFrame
        title={theme?.name ?? (isNew ? t('admin.appearance.editor.untitled') : '')}
        onBack={back}
        busy={!error}
        actions={
          <>
            <Button size="lg" onClick={back}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" size="lg" disabled>
              {t('admin.whatsapp.save')}
            </Button>
          </>
        }
      >
        {error ? (
          <EmptyState icon="alert-triangle" title={t('admin.appearance.editor.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        ) : (
          <EditorSkeleton />
        )}
      </EditorFrame>
    )
  }

  const themeData = withoutStamp(data.data)
  const initial = saved ?? (isNew ? { name: '', description: '', themeData } : { name: theme.name, description: theme.description, themeData })

  return (
    <ThemeEditor
      key={`${id ?? 'new'}:${version}`}
      theme={theme}
      themes={themes}
      initial={initial}
      cloneFromId={sourceId}
      onSaved={(next) => {
        setSaved(next)
        setVersion((count) => count + 1)
        list.reload()
      }}
    />
  )
}

export default AdminThemeEditorPage
