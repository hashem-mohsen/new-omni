// =============================================================
// Admin Payment gateways – /admin/billing/gateways
// (Figma "Payment gateways — Default / Secret shown / Error / Saved")
//   <TopBar /> Admin / Billing / Payment gateways · [Save changes]
//   (errors) red banner "PayPal can't be enabled yet – Add the Client ID and
//            Secret key, then save."
//   <GatewayCard />s, 2 a row (gap 16) → 1 under 992px
// Save changes is enabled once something changed. An enabled gateway needs
// all its fields; errors show after the first Save and follow the typing.
// Saved → toast "Payment settings saved". Leaving with unsaved changes asks
// first (useUnsavedChanges). A failed save shows the server's message (GAP-PG03).
// Data: get_payment_gateway_admin → update_pay_gateway with the whole object
// back (gateways.utils.js maps the card fields to the API keys).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useFormat } from '@/shared/hooks/useFormat'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import GatewayCard from '../components/GatewayCard'
import { GATEWAYS, toGatewayPayload, toGatewayValues } from '../gateways.utils'
import { getPaymentGateways, updatePaymentGateways } from '../admin.api'
import { ADMIN_ROUTES } from '../admin.routes'

// → { [gatewayId]: { [field]: true } } for enabled gateways with empty fields
function gatewayErrors(values) {
  const errors = {}
  for (const gateway of GATEWAYS) {
    const value = values[gateway.id]
    if (!value?.enabled) continue
    const missing = gateway.fields.filter((field) => !String(value[field.key] ?? '').trim())
    if (missing.length) errors[gateway.id] = Object.fromEntries(missing.map((field) => [field.key, true]))
  }
  return errors
}

function GatewaysSkeleton() {
  return (
    <div className="omni-admin-gateways" aria-hidden="true">
      {GATEWAYS.map((gateway) => (
        <Panel key={gateway.id} className="omni-admin-card omni-admin-gateway">
          <span className="omni-admin-bone omni-admin-bone--label" />
          <span className="omni-admin-bone omni-admin-gateway__bone" />
          <span className="omni-admin-bone omni-admin-gateway__bone" />
        </Panel>
      ))}
    </div>
  )
}

function AdminGatewaysPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { locale } = useFormat()
  const { data, error, reload } = useApiData(getPaymentGateways)
  // The last saved API object – newer than `data` after a save
  const [saved, setSaved] = useState(null)
  const [draft, setDraft] = useState(null)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const settings = saved ?? data
  const base = settings ? toGatewayValues(settings) : null
  const values = draft ?? base
  const dirty = Boolean(draft && base && JSON.stringify(draft) !== JSON.stringify(base))
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted && values ? gatewayErrors(values) : {}
  const failing = GATEWAYS.filter((gateway) => errors[gateway.id])

  const update = (id, changes) => setDraft((current) => {
    const from = current ?? base
    return { ...from, [id]: { ...from[id], ...changes } }
  })

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(gatewayErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const next = toGatewayPayload(settings, values)
      await updatePaymentGateways(next)
      setSaved(next)
      setDraft(null)
      setAttempted(false)
      toast(t('admin.gateways.saved'))
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  // "PayPal can't be enabled yet" + "Add the Client ID and Secret key, then save."
  const banner = () => {
    if (!failing.length) return null
    const list = new Intl.ListFormat(locale, { type: 'conjunction' })
    if (failing.length === 1) {
      const gateway = failing[0]
      const fields = Object.keys(errors[gateway.id]).map((key) => t(`admin.gateways.fields.${key}`))
      return (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.gateways.errors.title', { name: t(`admin.gateways.names.${gateway.id}`) })}>
          {t('admin.gateways.errors.text', { fields: list.format(fields) })}
        </Notice>
      )
    }
    return (
      <Notice
        tone="danger"
        className="omni-admin-alert"
        icon="alert-circle"
        title={t('admin.gateways.errors.titleMany', { names: list.format(failing.map((gateway) => t(`admin.gateways.names.${gateway.id}`))) })}
      >
        {t('admin.gateways.errors.textMany')}
      </Notice>
    )
  }

  const content = () => {
    if (!values) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.gateways.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <>
          <p className="visually-hidden" role="status">
            {t('admin.gateways.loading')}
          </p>
          <GatewaysSkeleton />
        </>
      )
    }

    return (
      <>
        {saveError && (
          <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={t('admin.gateways.errors.saveTitle')}>
            {saveError}
          </Notice>
        )}
        {banner()}
        <div className="omni-admin-gateways">
          {GATEWAYS.map((gateway) => (
            <GatewayCard key={gateway.id} gateway={gateway} value={values[gateway.id]} errors={errors[gateway.id]} onChange={(changes) => update(gateway.id, changes)} />
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="omni-admin-overview">
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.billing'), to: ADMIN_ROUTES.plans }, { label: t('admin.gateways.title') }]}
        title={t('admin.gateways.title')}
        subtitle={t('admin.gateways.subtitle')}
        actions={
          <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
            {t('admin.gateways.save')}
          </Button>
        }
      />

      {content()}

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default AdminGatewaysPage
