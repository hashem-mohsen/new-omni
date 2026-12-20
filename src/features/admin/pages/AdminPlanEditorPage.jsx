// =============================================================
// Admin plan editor – /admin/billing/plans/new and /admin/billing/plans/:id/edit
// (Figma "Plans · New plan — Default / Error", "Plans · Edit plan — Edit /
// Discard changes")
//   <TopBar /> Admin / Billing / New plan
//     [←] New plan                                [Cancel] [Create plan]
//   (errors) "2 fields need your attention" banner
//   <PlanForm /> (772)                <PlanPreview /> (340, sticky)
// Errors show after the first Create / Save and then follow the typing.
// Save → add_plan / update_plan_data → back to the list + "Plan saved" toast.
// Unsaved changes: leaving the page any way (←, Cancel, sidebar, browser
// back) asks first – Discard continues (← / Cancel → the list); closing or
// reloading the tab gets the browser's prompt (useUnsavedChanges).
// Edit loads get_plans and picks the plan; an unknown id goes back to the
// list (GAP-P13).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Notice from '@/shared/components/Notice/Notice'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { PlanForm, PlanPreview } from '../components/PlanForm'
import { PlanCardSkeleton } from '../components/PlanCard'
import { ADMIN_ROUTES } from '../admin.routes'
import { createPlan, getPlans, updatePlan } from '../admin.api'
import { EMPTY_PLAN, fromApi, toPayload, validatePlan } from '../plans.utils'

function EditorTopBar({ title, actions, onBack }) {
  const { t } = useTranslation()
  return (
    <TopBar
      className="omni-admin-plan-editor__topbar"
      home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
      showPlan={false}
      breadcrumb={[{ label: t('sidebar.nav.billing'), to: ADMIN_ROUTES.plans }, { label: title }]}
      title={
        <>
          <Button size="md" icon="arrow-left" iconOnly label={t('admin.plans.form.back')} className="omni-admin-plan-editor__back" onClick={onBack} />
          {title}
        </>
      }
      actions={actions}
    />
  )
}

function PlanEditor({ initial, isNew }) {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState(null)

  const dirty = JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !busy)
  const errors = submitted ? validatePlan(values) : {}
  const errorCount = Object.keys(errors).length
  const title = t(isNew ? 'admin.plans.form.newTitle' : 'admin.plans.form.editTitle')

  const change = (patch) => setValues((current) => ({ ...current, ...patch }))
  const backToList = () => navigate(ADMIN_ROUTES.plans)

  const save = async () => {
    setSubmitted(true)
    setServerError(null)
    if (Object.keys(validatePlan(values)).length) {
      // Wait for the error styles, then take the user to the first one
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        document.querySelector('.omni-admin-plan-form [aria-invalid="true"]')?.focus({ preventScroll: true })
      })
      return
    }
    setBusy(true)
    try {
      const payload = toPayload(values)
      await (isNew ? createPlan(payload) : updatePlan(payload))
      guard.allow(backToList)
      toast(t('admin.plans.saved.title'), { description: t('admin.plans.saved.text', { name: payload.title }) })
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setServerError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="omni-admin-overview omni-admin-plan-editor">
      <EditorTopBar
        title={title}
        onBack={backToList}
        actions={
          <>
            <Button size="lg" disabled={busy} onClick={backToList}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" size="lg" loading={busy} onClick={save}>
              {t(isNew ? 'admin.plans.form.create' : 'admin.plans.form.save')}
            </Button>
          </>
        }
      />

      {errorCount > 0 && (
        <Notice tone="danger" icon="alert-circle" title={t('admin.plans.errors.summary', { count: errorCount })} className="omni-admin-plan-editor__alert">
          {t(isNew ? 'admin.plans.errors.fixToCreate' : 'admin.plans.errors.fixToSave', { count: errorCount })}
        </Notice>
      )}
      {serverError && (
        <Notice tone="danger" icon="alert-circle" title={t(isNew ? 'admin.plans.errors.createFailed' : 'admin.plans.errors.saveFailed')} className="omni-admin-plan-editor__alert">
          {serverError}
        </Notice>
      )}

      <div className="omni-admin-plan-editor__body">
        <PlanForm values={values} errors={errors} onChange={change} />
        <PlanPreview values={values} />
      </div>

      {guard.blocked && (
        <UnsavedChangesDialog
          description={isNew ? t('admin.plans.discard.textNew') : t('admin.plans.discard.text', { name: initial.title })}
          onStay={guard.stay}
          onDiscard={guard.leave}
        />
      )}
    </div>
  )
}

// Loads the plan for /:id/edit
function EditPlan({ id }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data, error, reload } = useApiData(getPlans)

  if (!data) {
    return (
      <div className="omni-admin-overview omni-admin-plan-editor">
        <EditorTopBar title={t('admin.plans.form.editTitle')} onBack={() => navigate(ADMIN_ROUTES.plans)} />
        {error ? (
          <EmptyState icon="alert-triangle" title={t('admin.plans.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        ) : (
          <div className="omni-admin-plan-editor__body" aria-busy="true">
            <p className="visually-hidden" role="status">
              {t('admin.plans.loading')}
            </p>
            <PlanCardSkeleton />
          </div>
        )}
      </div>
    )
  }

  const plan = data.find((item) => String(item.id) === id)
  if (!plan) return <Navigate to={ADMIN_ROUTES.plans} replace />
  return <PlanEditor key={plan.id} initial={fromApi(plan)} isNew={false} />
}

function AdminPlanEditorPage() {
  const { id } = useParams()
  return id === undefined ? <PlanEditor initial={EMPTY_PLAN} isNew /> : <EditPlan id={id} />
}

export default AdminPlanEditorPage
