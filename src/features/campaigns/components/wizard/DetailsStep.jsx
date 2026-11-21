// =============================================================
// Step 1 · Campaign details (Figma D1)
//   name (counter /60) · type (6 radio cards) · description (optional)
//   start / end dates · schedule notice ("Runs for 11 days…")
// =============================================================
import { useTranslation } from 'react-i18next'
import FormField, { FieldError, FieldLabel, TextArea, TextInput } from '@/shared/components/FormField/FormField'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Notice from '@/shared/components/Notice/Notice'
import Icon from '@/shared/components/Icon/Icon'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import { CAMPAIGN_TYPES } from '../../campaigns.mock'
import { NAME_MAX, dateStatus, detailsErrors, durationDays } from '../../campaigns.utils'
import { useCampaignText } from '../../useCampaignText'

function ScheduleNotice({ campaign }) {
  const { t } = useTranslation()
  const { shortDate } = useCampaignText()
  const status = dateStatus(campaign)
  if (!status) return null

  const count = durationDays(campaign)
  if (status === 'completed') {
    return <Notice tone="warning">{t('campaigns.wizard.schedule.past', { count })}</Notice>
  }
  return (
    <Notice>
      {status === 'upcoming'
        ? t('campaigns.wizard.schedule.upcoming', { count, date: shortDate(campaign.startDate) })
        : t('campaigns.wizard.schedule.active', { count })}
    </Notice>
  )
}

function DetailsStep({ campaign, onChange, showErrors }) {
  const { t } = useTranslation()
  const errors = showErrors ? detailsErrors(campaign) : {}
  const errorText = (field) => errors[field] && t(`campaigns.wizard.errors.${errors[field]}`)

  return (
    <section className="omni-wizard-step">
      <SectionHeading
        number={1}
        title={t('campaigns.wizard.details.heading')}
        subtitle={t('campaigns.wizard.details.subheading')}
      />

      <FormField label={t('campaigns.wizard.details.name')} required error={errorText('name')}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-invalid={Boolean(errors.name)}
            aria-required="true"
            value={campaign.name}
            maxLength={NAME_MAX}
            placeholder={t('campaigns.wizard.details.namePlaceholder')}
            onChange={(event) => onChange({ name: event.target.value })}
            suffix={`${campaign.name.length}/${NAME_MAX}`}
          />
        )}
      </FormField>

      <fieldset className="omni-wizard-step__fieldset">
        <FieldLabel as="legend" required>
          {t('campaigns.wizard.details.type')}
        </FieldLabel>
        <div className="omni-wizard-step__types">
          {CAMPAIGN_TYPES.map((type) => (
            <ChoiceCard
              key={type.id}
              type="radio"
              name="campaign-type"
              value={type.id}
              checked={campaign.type === type.id}
              onChange={() => onChange({ type: type.id })}
              leading={<Icon name={type.icon} size={16} />}
              title={t(`campaigns.types.${type.id}`)}
            />
          ))}
        </div>
        {errors.type && <FieldError>{errorText('type')}</FieldError>}
      </fieldset>

      <FormField label={t('campaigns.wizard.details.description')} optional={t('campaigns.wizard.optional')}>
        {(id) => (
          <TextArea
            id={id}
            rows={3}
            value={campaign.description}
            placeholder={t('campaigns.wizard.details.descriptionPlaceholder')}
            onChange={(event) => onChange({ description: event.target.value })}
          />
        )}
      </FormField>

      <div className="omni-wizard-step__dates">
        <FormField label={t('campaigns.wizard.details.start')} required error={errorText('startDate')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              type="date"
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.startDate)}
              aria-required="true"
              value={campaign.startDate}
              onChange={(event) => onChange({ startDate: event.target.value })}
            />
          )}
        </FormField>
        <FormField label={t('campaigns.wizard.details.end')} required error={errorText('endDate')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              type="date"
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.endDate)}
              aria-required="true"
              min={campaign.startDate || undefined}
              value={campaign.endDate}
              onChange={(event) => onChange({ endDate: event.target.value })}
            />
          )}
        </FormField>
      </div>

      <ScheduleNotice campaign={campaign} />
    </section>
  )
}

export default DetailsStep
