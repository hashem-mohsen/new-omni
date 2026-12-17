// =============================================================
// Edit company drawer (Figma "Companies · List — Edit company" / "— Error")
//   Company name* · Email* · Mobile number · Timezone
//   Subscription: Plan · Plan expires ("The company keeps access until this date.")
//   [Cancel] [Save changes]
// Picking another plan is saved at once (update_plan) and the list reloads –
// the drawer stays open and shows the new plan + expiry. Everything else is
// saved by "Save changes" (update_user with the whole user object).
// There is no "No plan" choice (decision 2026-12-17).
// `company` is always the latest row from the list (it updates after a reload);
// while the list reloads (`refreshing`) saving waits, so update_user never
// sends back the plan from before a plan change.
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Drawer from '@/shared/components/Drawer/Drawer'
import Icon from '@/shared/components/Icon/Icon'
import Select from '@/shared/components/Select/Select'
import FormField, { FieldError, TextInput } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { dateToExpire, expireToDate, timezoneOptions, validateCompany } from '../companies.utils'
import { updateCompany, updateCompanyPlan } from '../admin.api'

// A request error → the text to show
function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

function EditCompanyDrawer({ company, plans, refreshing = false, onClose, onChanged }) {
  const { t } = useTranslation()
  const toast = useToast()
  const errorText = useErrorText()
  const titleId = useId()
  const [form, setForm] = useState({ name: company.name, email: company.email, mobile: company.mobile, timezone: company.timezone })
  const [expireDraft, setExpireDraft] = useState(null) // null = not touched → the company's own date
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState(null)
  const [planError, setPlanError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [changingPlan, setChangingPlan] = useState(false)

  const expireValue = expireDraft ?? expireToDate(company.planExpire)
  const set = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: null }))
  }
  const fieldError = (field) => errors[field] && t(`admin.companies.errors.${errors[field]}`)

  const changePlan = async (planId) => {
    const plan = plans.find((item) => item.id === planId)
    if (!plan || planId === company.plan?.id) return
    setPlanError(null)
    setChangingPlan(true)
    try {
      await updateCompanyPlan({ uid: company.uid, plan })
      setExpireDraft(null) // show the expiry the new plan sets
      onChanged()
      toast(t('admin.companies.edit.planUpdated', { plan: plan.title }))
    } catch (problem) {
      setPlanError(errorText(problem))
    } finally {
      setChangingPlan(false)
    }
  }

  const save = async () => {
    const problems = validateCompany(form)
    setErrors(problems)
    setSaveError(null)
    if (Object.keys(problems).length) return

    setSaving(true)
    try {
      // Unchanged date → the exact stored value is sent back
      const planExpire = expireDraft === null || expireDraft === expireToDate(company.planExpire) ? company.raw.plan_expire : String(dateToExpire(expireDraft))
      await updateCompany({
        ...company.raw,
        name: form.name.trim(),
        email: form.email.trim(),
        mobile_with_country_code: form.mobile.trim(),
        timezone: form.timezone,
        plan_expire: planExpire,
      })
      onChanged()
      toast(t('admin.companies.edit.saved'))
      onClose()
    } catch (problem) {
      setSaveError(errorText(problem))
      setSaving(false)
    }
  }

  return (
    <Drawer labelledBy={titleId} width={420} onClose={onClose} className="omni-admin-drawer">
      <form
        className="omni-admin-drawer__form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
      >
        <header className="omni-admin-drawer__header">
          <div>
            <h2 id={titleId} className="omni-admin-drawer__title">
              {t('admin.companies.edit.title')}
            </h2>
            <p className="omni-admin-drawer__subtitle">{company.name}</p>
          </div>
          <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
        </header>

        <div className="omni-admin-drawer__body">
          <FormField label={t('admin.companies.edit.name')} required error={fieldError('name')}>
            {(id, describedBy) => <TextInput id={id} aria-describedby={describedBy} value={form.name} onChange={set('name')} autoFocus />}
          </FormField>
          <FormField label={t('admin.companies.edit.email')} required error={fieldError('email')}>
            {(id, describedBy) => (
              <TextInput id={id} aria-describedby={describedBy} type="email" dir="ltr" prefix={<Icon name="mail" size={15} />} value={form.email} onChange={set('email')} />
            )}
          </FormField>
          <FormField label={t('admin.companies.edit.mobile')} error={fieldError('mobile')}>
            {(id, describedBy) => (
              <TextInput id={id} aria-describedby={describedBy} type="tel" dir="ltr" prefix={<Icon name="calls" size={15} />} value={form.mobile} onChange={set('mobile')} />
            )}
          </FormField>
          <FormField label={t('admin.companies.edit.timezone')}>
            {(id) => (
              <Select
                id={id}
                label={t('admin.companies.edit.timezone')}
                value={form.timezone}
                options={timezoneOptions(form.timezone)}
                onChange={(timezone) => setForm((current) => ({ ...current, timezone }))}
                className="omni-admin-drawer__select"
              />
            )}
          </FormField>

          <h3 className="omni-admin-drawer__section">{t('admin.companies.edit.subscription')}</h3>

          <FormField label={t('admin.companies.edit.plan')} hint={changingPlan || refreshing ? t('admin.companies.edit.planSaving') : undefined}>
            {(id) => (
              <Select
                id={id}
                label={t('admin.companies.edit.plan')}
                value={company.plan?.id}
                placeholder={t('admin.companies.edit.choosePlan')}
                options={plans.map((plan) => ({ value: plan.id, label: plan.title }))}
                onChange={changePlan}
                disabled={changingPlan || saving || refreshing}
                className="omni-admin-drawer__select"
              />
            )}
          </FormField>
          {planError && <FieldError>{planError}</FieldError>}

          {company.plan && (
            <FormField label={t('admin.companies.edit.expires')} hint={t('admin.companies.edit.expiresHint')}>
              {(id, describedBy) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  type="date"
                  prefix={<Icon name="calendar" size={15} />}
                  value={expireValue}
                  disabled={changingPlan}
                  onChange={(event) => event.target.value && setExpireDraft(event.target.value)}
                />
              )}
            </FormField>
          )}

          {saveError && <FieldError>{saveError}</FieldError>}
        </div>

        <footer className="omni-admin-drawer__footer">
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" loading={saving} disabled={changingPlan || refreshing}>
            {saving ? t('admin.companies.edit.saving') : t('admin.companies.edit.save')}
          </Button>
        </footer>
      </form>
    </Drawer>
  )
}

export default EditCompanyDrawer
