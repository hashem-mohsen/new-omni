// =============================================================
// Contact form – fields shared by "Add contact" and "Edit contact" (Figma)
// -------------------------------------------------------------
//   const form = useContactForm(initialValues, { contacts, exceptId })   (../useContactForm.js)
//   <ContactFields form={form} store={store} fields={['channel', 'note']} onViewDuplicate={…} />
// Always: First name* · Last name* · Phone number* · Email (optional) ·
//         Labels · Assigned agent
// `fields` adds: 'channel' (+ hint) and 'note' (Internal note, optional) – Add only;
//                'vipHint' – "VIP contacts are always routed…" when VIP is picked (Edit)
// =============================================================
import { useTranslation } from 'react-i18next'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import PhoneInput from '@/shared/components/PhoneInput/PhoneInput'
import Select from '@/shared/components/Select/Select'
import MultiSelect from '@/shared/components/MultiSelect/MultiSelect'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import { fullName } from '../contacts.utils'

const UNASSIGNED = 'none'

function ContactFields({ form, store, fields = [], onViewDuplicate }) {
  const { t } = useTranslation()
  const { values, shown, set, touch } = form
  const { agents, labels, channelAccounts } = store

  const error = (field) => {
    const code = shown(field)
    if (!code) return undefined
    if (code === 'duplicate') {
      return (
        <>
          {t('contacts.form.errors.duplicate', { name: fullName(form.duplicate) })}{' '}
          <Button variant="link" className="omni-contact-form__link" onClick={() => onViewDuplicate(form.duplicate)}>
            {t('contacts.actions.view')}
          </Button>
        </>
      )
    }
    return t(`contacts.form.errors.${field}.${code}`)
  }

  const text = (field) => (id, describedBy) => (
    <TextInput
      id={id}
      aria-describedby={describedBy}
      aria-invalid={Boolean(shown(field)) || undefined}
      value={values[field]}
      onChange={(event) => set(field)(event.target.value)}
      onBlur={touch(field)}
      type={field === 'email' ? 'email' : 'text'}
      dir={field === 'email' ? 'ltr' : 'auto'}
    />
  )

  const vip = values.labels.includes('vip')

  return (
    <div className="omni-contact-form">
      <div className="omni-contact-form__row">
        <FormField label={t('contacts.form.firstName')} required error={error('firstName')}>
          {text('firstName')}
        </FormField>
        <FormField label={t('contacts.form.lastName')} required error={error('lastName')}>
          {text('lastName')}
        </FormField>
      </div>

      <FormField
        label={t('contacts.form.phone')}
        required={form.phoneRequired}
        error={error('phone')}
        hint={fields.includes('channel') ? t('contacts.form.phoneHint') : undefined}
      >
        {(id, describedBy) => (
          <span onBlur={touch('phone')}>
            <PhoneInput
              variant="field"
              id={id}
              aria-describedby={describedBy}
              invalid={Boolean(shown('phone'))}
              value={values.phone}
              onChange={set('phone')}
            />
          </span>
        )}
      </FormField>

      <FormField label={t('contacts.form.email')} optional={t('contacts.form.optional')} error={error('email')}>
        {text('email')}
      </FormField>

      {fields.includes('channel') && (
        <FormField label={t('contacts.form.channel')} hint={t('contacts.form.channelHint')}>
          {(id) => (
            <Select
              id={id}
              label={t('contacts.form.channel')}
              value={values.channelAccountId}
              onChange={set('channelAccountId')}
              menuSize="lg"
              options={channelAccounts.map((account) => ({
                value: account.id,
                label: `${t(`contacts.platforms.${account.platform}`)} · ${account.name}`,
              }))}
            />
          )}
        </FormField>
      )}

      <FormField label={t('contacts.form.labels')}>
        {(id) => (
          <MultiSelect
            id={id}
            label={t('contacts.form.labels')}
            placeholder={t('contacts.form.labelsPlaceholder')}
            value={values.labels}
            onChange={set('labels')}
            // VIP is a flag in the API, not a label to pick (GAP-CT09)
            options={labels.filter((label) => label.id !== 'vip').map((label) => ({ value: label.id, label: label.name, tone: label.tone }))}
          />
        )}
      </FormField>

      <FormField
        label={t('contacts.form.agent')}
        hint={fields.includes('vipHint') && vip ? t('contacts.form.vipHint') : undefined}
      >
        {(id, describedBy) => (
          <span aria-describedby={describedBy}>
            <Select
              id={id}
              label={t('contacts.form.agent')}
              value={values.agentId ?? UNASSIGNED}
              onChange={(next) => set('agentId')(next === UNASSIGNED ? null : next)}
              menuSize="lg"
              options={[
                { value: UNASSIGNED, label: t('contacts.unassigned'), prefix: <span className="omni-contact-agent__placeholder" /> },
                ...agents.map((agent) => ({
                  value: agent.id,
                  label: agent.name,
                  prefix: <Avatar name={agent.name} size={22} />,
                })),
              ]}
            />
          </span>
        )}
      </FormField>

      {fields.includes('note') && (
        <FormField label={t('contacts.form.note')} optional={t('contacts.form.optional')} hint={t('contacts.form.noteHint')}>
          {(id, describedBy) => (
            <TextArea
              id={id}
              aria-describedby={describedBy}
              rows={2}
              dir="auto"
              value={values.note}
              onChange={(event) => set('note')(event.target.value)}
            />
          )}
        </FormField>
      )}
    </div>
  )
}

export default ContactFields
