// =============================================================
// Admin Settings › Languages › Edit translations – /admin/settings/languages/:code/edit
// (Figma "Settings · Languages · Edit translations — Default / Editing /
// Missing filter / Error / Saving / Discard changes")
//   <TopBar /> Admin / Settings / Languages / Arabic
//     [←] Arabic · Edit translations · Right to left
//                          (• 2 unsaved changes) [Cancel] [Save changes]
//   (errors) "1 translation needs a fix" banner
//   1,184 of 1,240 translated ▬▬ 95%
//   [All | Missing | Translated] (counts) · search (key, source, translation)
//   Key · English · source · Arabic input – 10 a page (GAP-TR06)
// Source column: English, else the default language (GAP-TR02). The keys
// are flat, so there is no sections filter (GAP-TR04).
// Save → update-one-translation with the whole file → "Translations saved".
// Edited rows must keep the source's placeholders ({name}, {{1}}…) – checked
// on Save, then while typing (GAP-TR05).
// Leaving with unsaved changes asks first ("Discard changes?").
// Data: get-all-translation-name + get-default-language (names), then
// get-one-translation for the language and the source.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Notice from '@/shared/components/Notice/Notice'
import Pagination from '@/shared/components/Pagination/Pagination'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePagination } from '@/shared/hooks/usePagination'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { TranslationProgress, TranslationTable, TranslationsSkeleton } from '../components/TranslationParts'
import { PAGE_SIZE, isMissing, matches, missingPlaceholders, sourceLanguage, toLanguage, translationRows } from '../languages.utils'
import { ADMIN_ROUTES } from '../admin.routes'
import { getLanguages, getTranslation, updateTranslation } from '../admin.api'

// The language's file and the source's (the same file when they match)
async function loadFiles({ code, sourceCode }, options) {
  if (!code) return null
  const [target, source] = await Promise.all([getTranslation({ code }, options), sourceCode && sourceCode !== code ? getTranslation({ code: sourceCode }, options) : null])
  return { target, source: source ?? target }
}

const FILTERS = ['all', 'missing', 'translated']

function TranslationsFrame({ language, onBack, actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview omni-admin-translations" aria-busy={busy || undefined}>
      <TopBar
        className="omni-admin-plan-editor__topbar"
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.languages'), to: ADMIN_ROUTES.languages }, { label: language?.name ?? '' }]}
        title={
          <>
            <Button size="md" icon="arrow-left" iconOnly label={t('admin.translations.back')} className="omni-admin-plan-editor__back" onClick={onBack} />
            <bdi>{language?.name ?? ''}</bdi>
          </>
        }
        subtitle={language ? t('admin.translations.subtitle', { direction: t(language.rtl ? 'admin.languages.rtl' : 'admin.languages.ltr') }) : undefined}
        actions={actions}
      />
      {children}
    </div>
  )
}

function TranslationsEditor({ language, sourceName, target, source, isSource, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { number } = useFormat()
  const rows = translationRows(source, target)
  // Only the changed keys: key → new text
  const [edits, setEdits] = useState({})
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const edited = new Set(Object.keys(edits))
  const dirty = edited.size > 0
  const guard = useUnsavedChanges(dirty && !busy)

  const valueOf = (row) => edits[row.key] ?? row.saved
  const values = Object.fromEntries(rows.map((row) => [row.key, valueOf(row)]))
  const missingCount = rows.filter((row) => isMissing(values[row.key])).length
  const counts = { all: rows.length, missing: missingCount, translated: rows.length - missingCount }

  // Edited, filled rows that lost a placeholder of the source (not when
  // editing the source language itself)
  const problems = Object.fromEntries(
    (isSource ? [] : rows)
      .filter((row) => edited.has(row.key) && !isMissing(values[row.key]))
      .map((row) => [row.key, missingPlaceholders(row.source, values[row.key])])
      .filter(([, lost]) => lost.length),
  )
  const errors = attempted ? problems : {}
  const errorCount = Object.keys(errors).length

  const visible = rows.filter((row) => {
    const missing = isMissing(values[row.key])
    if (filter === 'missing' && !missing) return false
    if (filter === 'translated' && missing) return false
    return matches(row, values[row.key], query)
  })
  const pager = usePagination(visible, PAGE_SIZE, [filter, query])

  const change = (key, text) => {
    const row = rows.find((item) => item.key === key)
    setEdits((current) => {
      const next = { ...current }
      if (text === row.saved) delete next[key]
      else next[key] = text
      return next
    })
  }

  const backToList = () => navigate(ADMIN_ROUTES.languages)

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    const firstProblem = Object.keys(problems)[0]
    if (firstProblem) {
      // Show the page with the first one, when the current filter lists it
      const index = visible.findIndex((row) => row.key === firstProblem)
      if (index >= 0) pager.setPage(Math.floor(index / PAGE_SIZE) + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setBusy(true)
    try {
      const json = { ...target, ...edits }
      await updateTranslation({ code: language.code, json })
      toast(t('admin.translations.saved.title'), { description: t('admin.translations.saved.text', { name: language.name }) })
      onSaved(json)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <TranslationsFrame
      language={language}
      onBack={backToList}
      actions={
        <>
          {dirty && (
            <Pill tone="amber" dot>
              {t('admin.translations.unsaved', { count: edited.size })}
            </Pill>
          )}
          <Button size="lg" disabled={busy} onClick={backToList}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" size="lg" loading={busy} disabled={!dirty} onClick={save}>
            {busy ? t('admin.translations.saving') : t('admin.whatsapp.save')}
          </Button>
        </>
      }
    >
      {errorCount > 0 && (
        <Notice tone="danger" icon="alert-circle" title={t('admin.translations.errors.title', { count: errorCount })} className="omni-admin-alert">
          {t('admin.translations.errors.text', { count: errorCount })}
        </Notice>
      )}
      {saveError && (
        <Notice tone="danger" icon="alert-circle" title={t('admin.translations.errors.saveTitle')} className="omni-admin-alert">
          {saveError}
        </Notice>
      )}

      <Panel className="omni-admin-card omni-admin-translations__card">
        <TranslationProgress done={counts.translated} total={counts.all} />
        <div className="omni-admin-translations__toolbar">
          <SegmentedTabs
            label={t('admin.translations.filterLabel')}
            value={filter}
            items={FILTERS.map((id) => ({ value: id, label: t(`admin.translations.filters.${id}`), count: number(counts[id]) }))}
            onChange={setFilter}
          />
          <SearchInput size="sm" value={query} onChange={setQuery} placeholder={t('admin.translations.search')} label={t('admin.translations.search')} className="omni-admin-translations__search" />
        </div>
        <TranslationTable rows={pager.rows} values={values} edited={edited} errors={errors} language={language} sourceName={sourceName} onChange={change} />
        <Pagination
          page={pager.page}
          pageCount={pager.pageCount}
          onChange={pager.setPage}
          label={t('admin.translations.pages')}
          summary={t('admin.translations.showing', { from: number(pager.from), to: number(pager.to), total: number(visible.length) })}
        />
      </Panel>

      {guard.blocked && (
        <UnsavedChangesDialog
          title={t('admin.translations.discard.title')}
          description={t('admin.translations.discard.text')}
          onStay={guard.stay}
          onDiscard={guard.leave}
        />
      )}
    </TranslationsFrame>
  )
}

function AdminTranslationsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { code } = useParams()
  const list = useApiData(getLanguages)
  const languages = list.data ? list.data.files.map((file) => toLanguage(file, list.data.defaultCode)) : []
  const language = languages.find((item) => item.code === code) ?? null
  const source = sourceLanguage(languages)
  const files = useApiData(loadFiles, { code: language?.code ?? null, sourceCode: source?.code ?? null })
  // The last saved file – newer than the loaded one after a save
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)

  const error = list.error || files.error
  const back = () => navigate(ADMIN_ROUTES.languages)

  if (list.data && !language) return <Navigate to={ADMIN_ROUTES.languages} replace />

  if (!list.data || !files.data) {
    return (
      <TranslationsFrame
        language={language}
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
          <EmptyState icon="alert-triangle" title={t('admin.translations.loadError')}>
            <Button variant="primary" onClick={() => (list.error ? list.reload() : files.reload())}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        ) : (
          <Panel className="omni-admin-card omni-admin-translations__card">
            <p className="visually-hidden" role="status">
              {t('admin.translations.loading')}
            </p>
            <TranslationsSkeleton />
          </Panel>
        )}
      </TranslationsFrame>
    )
  }

  const target = saved ?? files.data.target
  // Editing the source itself: its saved texts are the reference
  const sourceFile = source?.code === language.code ? target : files.data.source

  return (
    <TranslationsEditor
      key={`${language.code}:${version}`}
      language={language}
      sourceName={source?.name ?? language.name}
      target={target}
      source={sourceFile}
      isSource={source?.code === language.code}
      onSaved={(json) => {
        setSaved(json)
        setVersion((count) => count + 1)
      }}
    />
  )
}

export default AdminTranslationsPage
