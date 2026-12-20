// =============================================================
// Editor parts shared by the Flow editor and the Chatbot builder
//   <EditorTopBar />  Dashboard / Automation / Flows / • <name> + status ·
//                     Save draft · Publish changes (active) | Publish
//                     + the unsaved-changes dialog (editor.guard)
//   <CanvasBanner />  bottom of the canvas (Figma 550 wide, radius 10):
//                     red  "1 step needs attention before you can publish: …"
//                     amber "AI built 8 steps from your description. …"
//   <EditorFrame />   loading / not found / the editor (by route id)
// =============================================================
import { useTranslation } from 'react-i18next'
import { useLocation, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { AutomationLoading, StatusPill } from './AutomationParts'
import { useAutomation } from '../automationStore'
import { automationBreadcrumb, countNodes, findById } from '../automation.utils'
import { useNodeText } from './useNodeText'

export function EditorTopBar({ kind, editor, wasActive }) {
  const { t } = useTranslation()
  const { draft, issues, saving, save, guard } = editor
  const subtitle = draft.ai ? t('automation.ai.draftSubtitle') : draft.description || t(`automation.${kind}.editorSubtitle`)

  return (
    <>
      <TopBar
        breadcrumb={automationBreadcrumb(t, [{ label: t(`automation.${kind}.title`), to: `/automation/${kind}` }, { label: draft.name }])}
        title={draft.name}
        subtitle={subtitle}
        actions={
          <>
            <StatusPill status={draft.status} />
            <Button size="lg" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => save(false)}>
              {t('automation.editor.saveDraft')}
            </Button>
            <Button variant="primary" size="lg" loading={saving === 'publish'} disabled={Boolean(saving) || issues.length > 0} onClick={() => save(true)}>
              {t(wasActive ? 'automation.editor.publishChanges' : 'automation.editor.publish')}
            </Button>
          </>
        }
      />
      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </>
  )
}

export function CanvasBanner({ editor }) {
  const { t } = useTranslation()
  const text = useNodeText()
  const { issues, draft } = editor

  if (issues.length) {
    const message =
      issues.length === 1
        ? t('automation.editor.issueOne', { detail: t(`automation.editor.issueDetail.${issues[0].kind}`, { name: text.title(issues[0].node) }) })
        : t('automation.editor.issueMany', { count: issues.length })
    return (
      <p className="omni-canvas-banner omni-canvas-banner--danger" role="alert">
        {message}
      </p>
    )
  }
  if (draft.ai) {
    return <p className="omni-canvas-banner omni-canvas-banner--ai">{t('automation.ai.built', { count: countNodes(draft.tree) })}</p>
  }
  return null
}

// Loads the item for /automation/<kind>/:id (or "new" → router state draft / blank)
export function EditorFrame({ kind, blank, children }) {
  const { t } = useTranslation()
  const { id } = useParams()
  const location = useLocation()
  const automation = useAutomation()
  const isNew = !id || id === 'new'
  const item = isNew ? null : findById(automation[kind], id)
  const back = automationBreadcrumb(t, [{ label: t(`automation.${kind}.title`), to: `/automation/${kind}` }])

  if (!automation.ready || (!isNew && !item)) {
    return (
      <div className="omni-automation">
        <TopBar breadcrumb={back} title={t(`automation.${kind}.title`)} />
        {!automation.ready ? (
          <AutomationLoading />
        ) : (
          <section className="omni-automation__card">
            <EmptyState icon="automation" title={t('automation.editor.notFound')} />
          </section>
        )}
      </div>
    )
  }

  const initial = item ?? location.state?.draft ?? blank(automation)
  // key: a new draft (template / AI) starts a fresh editor
  return children({ initial, key: `${id}-${location.key}`, wasActive: item?.status === 'active' })
}
