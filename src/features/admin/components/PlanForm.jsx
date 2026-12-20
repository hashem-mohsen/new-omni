// =============================================================
// Plan form + live preview (Figma "Plans · New plan — Default / Error",
// "Plans · Edit plan — Edit")
//   <PlanForm values={…} errors={…} onChange={(patch) => …} />
//     cards (radius 16, border 1px, padding 24, gap 18):
//       Plan details    name* · description (72px) · Plan type  Paid | Trial
//       Price & duration price* SAR · original price SAR ("Shown crossed out.") · duration* days
//                        – Trial has no prices, only the duration (GAP-P06)
//       Features        rows: label (+ hint) · [limit 120px] · switch
//       Add-ons         QR add-on → options box (navy/50, radius 12, padding 4 16):
//                        QR accounts [limit] · QR API access · WhatsApp warmer
//                        then Instagram inbox · Telegram inbox
//   <PlanPreview values={…} />  "Preview" card (340) + the note under it
// `errors` = { field: key } (validatePlan) – shown under the field.
// =============================================================
import { useTranslation } from 'react-i18next'
import FormField, { FieldError, TextArea, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Panel from '@/shared/components/Panel/Panel'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import Switch from '@/shared/components/Switch/Switch'
import { previewFeatures } from '../plans.utils'
import { PlanFeature, PlanPrice, PlanTag } from './PlanCard'

function ErrorText({ children }) {
  return (
    <>
      <Icon name="alert-circle" size={13} />
      {children}
    </>
  )
}

function FormCard({ title, subtitle, children }) {
  return (
    <Panel className="omni-admin-card omni-admin-plan-form__card">
      <header>
        <h2 className="omni-admin-plan-form__title">{title}</h2>
        {subtitle && <p className="omni-admin-plan-form__subtitle">{subtitle}</p>}
      </header>
      {children}
    </Panel>
  )
}

// Label (+ hint) on the start side, optional limit input + switch on the end
function ToggleRow({ label, hint, checked, onToggle, limit, error }) {
  const { t } = useTranslation()
  return (
    <div className={`omni-admin-plan-form__row ${error ? 'has-error' : ''}`}>
      <div className="omni-admin-plan-form__row-main">
        <div className="omni-admin-plan-form__row-text">
          <p className="omni-admin-plan-form__row-label">{label}</p>
          {hint && <p className="omni-admin-plan-form__row-hint">{hint}</p>}
        </div>
        {checked && limit && (
          <TextInput
            className="omni-admin-plan-form__limit"
            inputMode="numeric"
            placeholder={t('admin.plans.form.limitPlaceholder')}
            aria-label={limit.label}
            aria-invalid={error ? true : undefined}
            value={limit.value}
            onChange={(event) => limit.onChange(event.target.value)}
          />
        )}
        <Switch checked={checked} onChange={onToggle} label={<span className="visually-hidden">{label}</span>} />
      </div>
      {error && <FieldError>{error}</FieldError>}
    </div>
  )
}

export function PlanForm({ values, errors, onChange }) {
  const { t } = useTranslation()
  const error = (field) => errors[field] && <ErrorText>{t(`admin.plans.errors.${errors[field]}`)}</ErrorText>
  const field = (name) => (event) => onChange({ [name]: event.target.value })
  const toggle = (name) => (on) => onChange({ [name]: on })

  // Turning the QR add-on on with nothing inside it switches all its options on
  const toggleQr = (on) =>
    onChange(on && !values.qrAccountsOn && !values.restApiQr && !values.waWarmer ? { qrOn: true, qrAccountsOn: true, restApiQr: true, waWarmer: true } : { qrOn: on })

  return (
    <div className="omni-admin-plan-form">
      <FormCard title={t('admin.plans.form.details')}>
        <FormField label={t('admin.plans.form.name')} required error={error('title')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              aria-invalid={errors.title ? true : undefined}
              placeholder={t('admin.plans.form.namePlaceholder')}
              value={values.title}
              onChange={field('title')}
            />
          )}
        </FormField>
        <FormField label={t('admin.plans.form.description')}>
          {(id) => (
            <TextArea
              id={id}
              rows={2}
              className="omni-admin-plan-form__description"
              placeholder={t('admin.plans.form.descriptionPlaceholder')}
              value={values.description}
              onChange={field('description')}
            />
          )}
        </FormField>
        <div className="omni-field">
          <span className="omni-field__label">
            {t('admin.plans.form.type')}
          </span>
          <SegmentedTabs
            label={t('admin.plans.form.type')}
            className="omni-admin-plan-form__type"
            value={values.isTrial ? 'trial' : 'paid'}
            items={[
              { value: 'paid', label: t('admin.plans.paid') },
              { value: 'trial', label: t('admin.plans.trial') },
            ]}
            onChange={(type) => onChange({ isTrial: type === 'trial' })}
          />
        </div>
      </FormCard>

      <FormCard title={t(values.isTrial ? 'admin.plans.form.duration' : 'admin.plans.form.priceDuration')}>
        <div className={`omni-admin-plan-form__prices ${values.isTrial ? 'is-trial' : ''}`}>
          {!values.isTrial && (
            <>
              <FormField label={t('admin.plans.form.price')} required error={error('price')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    aria-invalid={errors.price ? true : undefined}
                    inputMode="decimal"
                    placeholder="0"
                    suffix={t('admin.plans.form.currency')}
                    value={values.price}
                    onChange={field('price')}
                  />
                )}
              </FormField>
              <FormField label={t('admin.plans.form.originalPrice')} hint={t('admin.plans.form.originalHint')} error={error('priceStrike')}>
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    aria-invalid={errors.priceStrike ? true : undefined}
                    inputMode="decimal"
                    placeholder={t('admin.plans.form.optional')}
                    suffix={t('admin.plans.form.currency')}
                    value={values.priceStrike}
                    onChange={field('priceStrike')}
                  />
                )}
              </FormField>
            </>
          )}
          <FormField label={t('admin.plans.form.durationLabel')} required error={error('duration')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                aria-invalid={errors.duration ? true : undefined}
                inputMode="numeric"
                placeholder="30"
                suffix={t('admin.plans.form.days')}
                value={values.duration}
                onChange={field('duration')}
              />
            )}
          </FormField>
        </div>
      </FormCard>

      <FormCard title={t('admin.plans.form.features')}>
        <div className="omni-admin-plan-form__rows">
          <ToggleRow
            label={t('admin.plans.features.contactLimit')}
            hint={t('admin.plans.form.contactLimitHint')}
            checked={values.contactLimitOn}
            onToggle={toggle('contactLimitOn')}
            limit={{ label: t('admin.plans.features.contactLimit'), value: values.contactLimit, onChange: (value) => onChange({ contactLimit: value }) }}
            error={errors.contactLimit && t(`admin.plans.errors.${errors.contactLimit}`)}
          />
          <ToggleRow label={t('admin.plans.features.chatTags')} checked={values.allowTag} onToggle={toggle('allowTag')} />
          <ToggleRow label={t('admin.plans.features.chatNotes')} checked={values.allowNote} onToggle={toggle('allowNote')} />
          <ToggleRow label={t('admin.plans.features.chatbot')} checked={values.allowChatbot} onToggle={toggle('allowChatbot')} />
          <ToggleRow label={t('admin.plans.features.cloudApi')} checked={values.allowApi} onToggle={toggle('allowApi')} />
          <ToggleRow label={t('admin.plans.features.waForms')} checked={values.allowWaForms} onToggle={toggle('allowWaForms')} />
        </div>
      </FormCard>

      <FormCard title={t('admin.plans.form.addons')} subtitle={t('admin.plans.form.addonsHint')}>
        <div className="omni-admin-plan-form__rows">
          <ToggleRow label={t('admin.plans.features.qrAddon')} hint={t('admin.plans.form.qrHint')} checked={values.qrOn} onToggle={toggleQr} />
          {values.qrOn && (
            <div className="omni-admin-plan-form__options">
              <ToggleRow
                label={t('admin.plans.features.qrAccounts')}
                checked={values.qrAccountsOn}
                onToggle={toggle('qrAccountsOn')}
                limit={{ label: t('admin.plans.features.qrAccounts'), value: values.qrAccounts, onChange: (value) => onChange({ qrAccounts: value }) }}
                error={errors.qrAccounts && t(`admin.plans.errors.${errors.qrAccounts}`)}
              />
              <ToggleRow label={t('admin.plans.features.qrApi')} checked={values.restApiQr} onToggle={toggle('restApiQr')} />
              <ToggleRow label={t('admin.plans.features.waWarmer')} checked={values.waWarmer} onToggle={toggle('waWarmer')} />
            </div>
          )}
          <ToggleRow label={t('admin.plans.features.instagramInbox')} hint={t('admin.plans.form.instagramHint')} checked={values.instagram} onToggle={toggle('instagram')} />
          <ToggleRow label={t('admin.plans.features.telegramInbox')} hint={t('admin.plans.form.telegramHint')} checked={values.telegram} onToggle={toggle('telegram')} />
        </div>
      </FormCard>
    </div>
  )
}

export function PlanPreview({ values }) {
  const { t } = useTranslation()
  const title = values.title.trim()

  return (
    <aside className="omni-admin-plan-preview" aria-label={t('admin.plans.form.preview')}>
      <p className="omni-admin-plan-preview__label">{t('admin.plans.form.preview')}</p>
      <div className="omni-admin-plan-preview__card">
        <header className="omni-admin-plan__header">
          <p className={`omni-admin-plan__title ${title ? '' : 'is-placeholder'}`}>
            <bdi>{title || t('admin.plans.form.name')}</bdi>
          </p>
          <PlanTag trial={values.isTrial} />
        </header>
        <PlanPrice plan={values} />
        <ul className="omni-admin-plan__features">
          {previewFeatures(values).map((item) => (
            <PlanFeature key={item.id} {...item} />
          ))}
        </ul>
      </div>
      <p className="omni-admin-plan-preview__note">{t('admin.plans.form.previewNote')}</p>
    </aside>
  )
}
