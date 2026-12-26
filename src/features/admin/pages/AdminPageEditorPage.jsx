// =============================================================
// Admin page editor (Figma "Website · Pages · New page — Default / Error",
// "Website · Pages · Privacy policy — Default")
//   /admin/website/pages/new             new custom page → [Publish page]
//   /admin/website/pages/legal/:slug     Privacy policy / Terms → [Save changes]
//   /admin/website/pages/:id/edit        custom page – filled in; saving waits
//                                        for an update endpoint (GAP-PG01)
//   <TopBar /> Admin / Pages / <title> · [←] title · [Cancel] [Publish | Save]
//   (errors) red banner "Add a page title to publish"
//   left (fill):  Page title * (custom pages) · rich text editor
//   right (340):  Page settings – URL (made from the title, editable; legal
//                 URLs are fixed) · Cover image (custom pages)
// Publish → add_page (multipart) → back to the list + "Page published" toast.
// Legal Save → update_privacy_policy / update_terms with the whole page.
// Leaving with unsaved changes asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import RichTextEditor from '../components/RichTextEditor'
import { CoverImageField } from '../components/PageParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { addPage, getCustomPages, getPageBySlug, updateLegalPage } from '../admin.api'
import { LEGAL_PAGES, slugify } from '../pages.utils'

function EditorFrame({ title, actions, onBack, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview omni-admin-plan-editor">
      <TopBar
        className="omni-admin-plan-editor__topbar"
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('admin.pages.title'), to: ADMIN_ROUTES.pages }, { label: title }]}
        title={
          <>
            <Button size="md" icon="arrow-left" iconOnly label={t('admin.pages.back')} className="omni-admin-plan-editor__back" onClick={onBack} />
            <bdi>{title}</bdi>
          </>
        }
        actions={actions}
      />
      {children}
    </div>
  )
}

// mode: 'new' | 'legal' | 'custom'
function PageEditor({ mode, page, title: legalTitle, takenSlugs = [] }) {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const isNew = mode === 'new'
  const isLegal = mode === 'legal'
  const initial = { title: page?.title ?? '', slug: page?.slug ?? '', content: page?.content ?? '', file: null }
  const [values, setValues] = useState(initial)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = values.title !== initial.title || values.slug !== initial.slug || values.content !== initial.content || values.file !== null
  const guard = useUnsavedChanges(dirty && !saving)
  const back = () => navigate(ADMIN_ROUTES.pages)

  // → { title?, slug? } error keys
  const validate = () => {
    const errors = {}
    if (isLegal) return errors
    if (!values.title.trim()) errors.title = 'titleRequired'
    if (!values.slug) errors.slug = 'slugRequired'
    else if (takenSlugs.includes(values.slug)) errors.slug = 'slugTaken'
    return errors
  }
  const errors = attempted ? validate() : {}
  const firstError = errors.title ?? errors.slug

  const set = (patch) => setValues((current) => ({ ...current, ...patch }))
  const changeTitle = (value) => set(slugTouched ? { title: value } : { title: value, slug: slugify(value) })

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(validate()).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      if (isLegal) {
        await updateLegalPage(page, values.content)
        guard.allow(back)
        toast(t('admin.pages.saved.title'), { description: t('admin.pages.saved.text', { url: `/${page.slug}` }) })
      } else {
        await addPage({ title: values.title.trim(), slug: values.slug, content: values.content, file: values.file })
        guard.allow(back)
        toast(t('admin.pages.published.title'), { description: t('admin.pages.published.text', { url: `/${values.slug}` }) })
      }
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const heading = isLegal ? legalTitle : isNew ? t('admin.pages.newTitle') : page.title
  const fieldError = (key) =>
    key && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.pages.errors.${key}`)}
      </>
    )

  return (
    <EditorFrame
      title={heading}
      onBack={back}
      actions={
        <>
          <Button size="lg" disabled={saving} onClick={back}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" size="lg" loading={saving} disabled={mode === 'custom' || (isLegal && !dirty)} onClick={save}>
            {t(isNew ? 'admin.pages.publish' : 'admin.pages.save')}
          </Button>
        </>
      }
    >
      {(firstError || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={saveError ? t('admin.pages.errors.saveFailed') : t(`admin.pages.errors.banner.${firstError}`)}>
          {saveError}
        </Notice>
      )}
      {mode === 'custom' && (
        <Notice tone="warning" icon="alert-circle" className="omni-admin-alert" title={t('admin.pages.editPending.title')}>
          {t('admin.pages.editPending.text')}
        </Notice>
      )}

      <div className="omni-admin-plan-editor__body">
        <Panel className="omni-admin-card omni-admin-pages__editor">
          {!isLegal && (
            <FormField label={t('admin.pages.fields.title')} required error={fieldError(errors.title)}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={errors.title ? true : undefined}
                  placeholder={t('admin.pages.fields.titlePlaceholder')}
                  value={values.title}
                  onChange={(event) => changeTitle(event.target.value)}
                />
              )}
            </FormField>
          )}
          <RichTextEditor
            value={values.content}
            onChange={(content) => set({ content })}
            label={t('admin.pages.fields.content')}
            placeholder={t(isNew ? 'admin.pages.fields.contentPlaceholderNew' : 'admin.pages.fields.contentPlaceholder')}
          />
        </Panel>

        <Panel className="omni-admin-card omni-admin-pages__settings">
          <h2 className="omni-admin-pages__title">{t('admin.pages.settings')}</h2>
          <FormField
            label={t('admin.pages.fields.url')}
            hint={t(isLegal ? 'admin.pages.fields.urlFixed' : 'admin.pages.fields.urlHint')}
            error={fieldError(errors.slug)}
          >
            {(id, describedBy) => (
              <TextInput
                id={id}
                dir="ltr"
                className={isLegal ? 'omni-admin-pages__url is-fixed' : 'omni-admin-pages__url'}
                prefix="/"
                readOnly={isLegal || mode === 'custom'}
                aria-describedby={describedBy}
                aria-invalid={errors.slug ? true : undefined}
                placeholder="about-us"
                value={values.slug}
                onChange={(event) => {
                  setSlugTouched(true)
                  set({ slug: slugify(event.target.value.replace(/^\/+/, '')) || '' })
                }}
              />
            )}
          </FormField>
          {!isLegal && <CoverImageField file={values.file} existing={page?.image} disabled={mode === 'custom'} onChange={(file) => set({ file })} />}
        </Panel>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </EditorFrame>
  )
}

function Loading({ title, error, reload }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <EditorFrame title={title} onBack={() => navigate(ADMIN_ROUTES.pages)}>
      <EmptyState icon={error ? 'alert-triangle' : 'file-text'} title={t(error ? 'admin.pages.loadError' : 'admin.pages.loading')}>
        {error && (
          <Button variant="primary" onClick={reload}>
            {t('admin.overview.retry')}
          </Button>
        )}
      </EmptyState>
    </EditorFrame>
  )
}

// Opened from the list → the page comes in the route state and shows at once;
// opened by URL → it is loaded first.
function LegalPageEditor({ slug }) {
  const { t } = useTranslation()
  const { state } = useLocation()
  const given = state?.page?.slug === slug ? state.page : null
  const legal = LEGAL_PAGES.find((item) => item.slug === slug)
  const title = t(`admin.pages.legal.${legal.key}`)
  if (given) return <PageEditor key={given.id} mode="legal" page={given} title={title} />
  return <LoadedLegalPage slug={slug} title={title} />
}

function LoadedLegalPage({ slug, title }) {
  const { data, error, reload } = useApiData(getPageBySlug, { slug })
  if (!data) return <Loading title={title} error={error} reload={reload} />
  return <PageEditor key={data.id} mode="legal" page={data} title={title} />
}

// New page: shown at once; the URLs in use come from the list (or load in the
// background) and are only needed when publishing.
function NewPageEditor() {
  const { state } = useLocation()
  const { data } = useApiData(getCustomPages)
  const used = data ? data.map((page) => page.slug) : (state?.slugs ?? [])
  return <PageEditor mode="new" takenSlugs={[...used, ...LEGAL_PAGES.map((item) => item.slug)]} />
}

function EditCustomPage({ id }) {
  const { t } = useTranslation()
  const { state } = useLocation()
  const given = state?.page && String(state.page.id) === id ? state.page : null
  const { data, error, reload } = useApiData(given ? skipLoad : getCustomPages)
  if (given) return <PageEditor key={given.id} mode="custom" page={given} />
  if (!data) return <Loading title={t('admin.pages.edit')} error={error} reload={reload} />
  const page = data.find((item) => String(item.id) === id)
  if (!page) return <Navigate to={ADMIN_ROUTES.pages} replace />
  return <PageEditor key={page.id} mode="custom" page={page} />
}

// Stand-in fetcher when the page came with the route state
const skipLoad = async () => null

function AdminPageEditorPage() {
  const { slug, id } = useParams()
  if (slug !== undefined) {
    if (!LEGAL_PAGES.some((item) => item.slug === slug)) return <Navigate to={ADMIN_ROUTES.pages} replace />
    return <LegalPageEditor slug={slug} />
  }
  return id === undefined ? <NewPageEditor /> : <EditCustomPage id={id} />
}

export default AdminPageEditorPage
