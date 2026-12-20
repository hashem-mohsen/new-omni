// =============================================================
// Admin Plans – /admin/billing/plans (Figma "Plans — Default")
//   <TopBar /> Admin / Billing / Plans · [+ New plan]
//   grid of <PlanCard />s (3 a row → 2 → 1), ⋯ = Edit plan / Delete plan
// States: loading (skeleton cards), error (retry), "No plans yet" (+ New plan).
// Delete → <DeletePlanDialog /> → toast + reload. Saving a plan comes back
// here with the "Plan saved" toast (AdminPlanEditorPage).
// Data: get_plans.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { CardEmpty } from '../components/AdminCard'
import PlanCard, { PlanCardSkeleton } from '../components/PlanCard'
import DeletePlanDialog from '../components/DeletePlanDialog'
import { ADMIN_ROUTES, editPlanPath } from '../admin.routes'
import { getPlans } from '../admin.api'
import { fromApi } from '../plans.utils'

function AdminPlansPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApiData(getPlans)
  const [deleting, setDeleting] = useState(null)

  const plans = (data ?? []).map(fromApi)
  const newPlan = () => navigate(ADMIN_ROUTES.newPlan)

  const afterDelete = (plan) => {
    setDeleting(null)
    reload()
    toast(t('admin.plans.deleted.title'), { description: t('admin.plans.deleted.text', { name: plan.title }) })
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.plans.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <div className="omni-admin-plans">
          <p className="visually-hidden" role="status">
            {t('admin.plans.loading')}
          </p>
          {Array.from({ length: 3 }, (_, i) => (
            <PlanCardSkeleton key={i} />
          ))}
        </div>
      )
    }

    if (plans.length === 0) {
      return (
        <Panel className="omni-admin-card omni-admin-plans__empty">
          <CardEmpty large icon="award" title={t('admin.plans.empty.title')} text={t('admin.plans.empty.text')}>
            <Button variant="primary" icon="plus" onClick={newPlan}>
              {t('admin.plans.new')}
            </Button>
          </CardEmpty>
        </Panel>
      )
    }

    return (
      <>
        {error && <p className="omni-admin-companies__refresh-error">{t('admin.plans.refreshError')}</p>}
        <div className="omni-admin-plans">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} onEdit={() => navigate(editPlanPath(plan.id))} onDelete={() => setDeleting(plan)} />
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.billing') }, { label: t('admin.plans.title') }]}
        title={t('admin.plans.title')}
        subtitle={t('admin.plans.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={newPlan}>
            {t('admin.plans.new')}
          </Button>
        }
      />

      {content()}

      {deleting && <DeletePlanDialog plan={deleting} onDeleted={afterDelete} onClose={() => setDeleting(null)} />}
    </div>
  )
}

export default AdminPlansPage
