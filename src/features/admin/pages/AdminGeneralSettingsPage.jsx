// =============================================================
// Admin Settings › General – /admin/settings/general
// (Figma "Settings · General — Default / Custom home page / Error / Saved")
//   <TopBar /> Admin / Settings / General · [Save changes] (enabled once something changed)
//   (errors) red banner – "Check the custom home page URL" when only the URL
//            is wrong, otherwise "Check the highlighted fields" (GAP-G09)
//   left (fill):  Branding – Logo · Platform name *
//                 Home page – Custom home page (+ Home page URL while on) ·
//                             Header and footer on login page
//                 Currency – Currency code · Symbol · Exchange rate
//   right (420):  SEO – Meta description (160 characters)
//                 Tutorial videos – Home page / Chatbot / Broadcast links
// Data: get_web_public. Save → update_web_config (multipart, new logo as
// `file`) → toast "Settings saved". Leaving with unsaved changes asks first.
// One column below 992px (GAP-G11).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Select from '@/shared/components/Select/Select'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { LogoField, SettingToggle, TutorialField } from '../components/GeneralSettingsParts'
import { META_MAX, currencyOptions, currencySymbol, generalErrors, toFields, toForm } from '../generalSettings.utils'
import { ADMIN_ROUTES } from '../admin.routes'
import { getWebPublic, updateWebConfig } from '../admin.api'

function GeneralFrame({ actions, busy, children }) {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-overview" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.general') }]}
        title={t('admin.general.title')}
        subtitle={t('admin.general.subtitle')}
        actions={actions}
      />
      {children}
    </div>
  )
}

function CardTitle({ title, subtitle }) {
  return (
    <header>
      <h2 className="omni-admin-plan-form__title">{title}</h2>
      {subtitle && <p className="omni-admin-plan-form__subtitle">{subtitle}</p>}
    </header>
  )
}

function GeneralForm({ settings, onSaved }) {
  const { t } = useTranslation()
  const toast = useToast()
  const initial = toForm(settings)
  const [values, setValues] = useState(initial)
  const [file, setFile] = useState(null)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const dirty = Boolean(file) || JSON.stringify(values) !== JSON.stringify(initial)
  const guard = useUnsavedChanges(dirty && !saving)
  const errors = attempted ? generalErrors(values) : {}
  const errorIds = Object.keys(errors)
  const bannerTitle = errorIds.length === 1 && errors.customHome ? t('admin.general.errors.urlTitle') : t('admin.general.errors.title')

  const set = (id, value) => setValues((current) => ({ ...current, [id]: value }))
  const change = (id) => (event) => set(id, event.target.value)

  const fieldError = (id) =>
    errors[id] && (
      <>
        <Icon name="alert-circle" size={13} />
        {t(`admin.general.errors.${errors[id]}`, { count: META_MAX })}
      </>
    )

  const invalid = (id) => (errors[id] ? true : undefined)

  const pickCurrency = (code) =>
    setValues((current) => ({ ...current, currencyCode: code, currencySymbol: code === current.currencyCode ? current.currencySymbol : currencySymbol(code) }))

  const save = async () => {
    setAttempted(true)
    setSaveError(null)
    if (Object.keys(generalErrors(values)).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSaving(true)
    try {
      const fields = toFields(values, settings.logo)
      await updateWebConfig(fields, file)
      toast(t('admin.general.saved'))
      onSaved(fields, Boolean(file))
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setSaveError(key ? t(`auth.errors.${key}`) : message)
      setSaving(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <GeneralFrame
      actions={
        <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
          {t('admin.whatsapp.save')}
        </Button>
      }
    >
      {(errorIds.length > 0 || saveError) && (
        <Notice tone="danger" icon="alert-circle" className="omni-admin-alert" title={saveError ? t('admin.general.errors.saveTitle') : bannerTitle}>
          {saveError}
        </Notice>
      )}

      <div className="omni-admin-general">
        <div className="omni-admin-general__column">
          <Panel className="omni-admin-card omni-admin-general__card">
            <CardTitle title={t('admin.general.branding')} />
            <LogoField logo={settings.logo} file={file} appName={values.appName} disabled={saving} onChange={setFile} />
            <FormField label={t('admin.general.fields.appName')} required hint={t('admin.general.fields.appNameHint')} error={fieldError('appName')}>
              {(id, describedBy) => (
                <TextInput id={id} aria-describedby={describedBy} aria-invalid={invalid('appName')} value={values.appName} onChange={change('appName')} />
              )}
            </FormField>
          </Panel>

          <Panel className="omni-admin-card omni-admin-general__card">
            <CardTitle title={t('admin.general.homePage')} />
            <div className="omni-admin-general__toggles">
              <div className="omni-admin-general__group">
                <SettingToggle
                  title={t('admin.general.customHome')}
                  text={t('admin.general.customHomeHint')}
                  checked={values.isCustomHome}
                  onChange={(checked) => set('isCustomHome', checked)}
                />
                {values.isCustomHome && (
                  <FormField label={t('admin.general.fields.customHome')} error={fieldError('customHome')}>
                    {(id, describedBy) => (
                      <TextInput
                        id={id}
                        type="url"
                        dir="ltr"
                        inputMode="url"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="https://"
                        aria-describedby={describedBy}
                        aria-invalid={invalid('customHome')}
                        prefix={<Icon name="link" size={14} className="omni-admin-general__affix" />}
                        value={values.customHome}
                        onChange={change('customHome')}
                      />
                    )}
                  </FormField>
                )}
              </div>
              <SettingToggle
                title={t('admin.general.loginHeaderFooter')}
                text={t('admin.general.loginHeaderFooterHint')}
                checked={values.loginHeaderFooter}
                onChange={(checked) => set('loginHeaderFooter', checked)}
              />
            </div>
          </Panel>

          <Panel className="omni-admin-card omni-admin-general__card">
            <CardTitle title={t('admin.general.currency')} />
            <div className="omni-admin-general__currency">
              <FormField label={t('admin.general.fields.currencyCode')}>
                {(id) => <Select id={id} label={t('admin.general.fields.currencyCode')} value={values.currencyCode} options={currencyOptions(initial.currencyCode)} onChange={pickCurrency} />}
              </FormField>
              <FormField label={t('admin.general.fields.symbol')}>
                {(id) => <TextInput id={id} autoComplete="off" value={values.currencySymbol} onChange={change('currencySymbol')} />}
              </FormField>
              <FormField label={t('admin.general.fields.exchangeRate')} hint={t('admin.general.fields.exchangeRateHint')} error={fieldError('exchangeRate')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    dir="ltr"
                    inputMode="decimal"
                    autoComplete="off"
                    aria-describedby={describedBy}
                    aria-invalid={invalid('exchangeRate')}
                    value={values.exchangeRate}
                    onChange={change('exchangeRate')}
                  />
                )}
              </FormField>
            </div>
          </Panel>
        </div>

        <div className="omni-admin-general__column">
          <Panel className="omni-admin-card omni-admin-general__card">
            <CardTitle title={t('admin.general.seo')} />
            <FormField
              label={t('admin.general.fields.metaDescription')}
              hint={t('admin.general.fields.metaCount', { count: values.metaDescription.length, max: META_MAX })}
              error={fieldError('metaDescription')}
            >
              {(id, describedBy) => (
                <TextArea
                  id={id}
                  rows={3}
                  maxLength={Math.max(META_MAX, initial.metaDescription.length)}
                  aria-describedby={describedBy}
                  aria-invalid={invalid('metaDescription')}
                  value={values.metaDescription}
                  onChange={change('metaDescription')}
                />
              )}
            </FormField>
          </Panel>

          <Panel className="omni-admin-card omni-admin-general__card">
            <CardTitle title={t('admin.general.tutorials')} subtitle={t('admin.general.tutorialsHint')} />
            <TutorialField label={t('admin.general.fields.homeTutorial')} value={values.homeTutorial} onChange={(value) => set('homeTutorial', value)} />
            <TutorialField label={t('admin.general.fields.chatbotTutorial')} value={values.chatbotTutorial} onChange={(value) => set('chatbotTutorial', value)} />
            <TutorialField label={t('admin.general.fields.broadcastTutorial')} value={values.broadcastTutorial} onChange={(value) => set('broadcastTutorial', value)} />
          </Panel>
        </div>
      </div>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </GeneralFrame>
  )
}

function AdminGeneralSettingsPage() {
  const { t } = useTranslation()
  const { data, error, reload } = useApiData(getWebPublic)
  // The last saved settings – newer than `data` after a save without a new logo
  const [saved, setSaved] = useState(null)
  const [version, setVersion] = useState(0)
  const settings = saved ?? data

  // A new logo gets a new file name on the server → load it again
  const afterSave = (fields, uploaded) => {
    setVersion((count) => count + 1)
    if (uploaded) {
      setSaved(null)
      reload()
    } else {
      setSaved({ ...settings, ...fields })
    }
  }

  if (!settings) {
    return (
      <GeneralFrame busy={!error}>
        <EmptyState icon={error ? 'alert-triangle' : 'settings'} title={t(error ? 'admin.general.loadError' : 'admin.general.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      </GeneralFrame>
    )
  }

  // Re-mount after a save (and when the reloaded logo arrives) so the form starts from the saved values
  return <GeneralForm key={`${version}:${settings.logo}`} settings={settings} onSaved={afterSave} />
}

export default AdminGeneralSettingsPage
