// =============================================================
// Task dialog (Figma "Create task" / "Edit task") – 520 wide, plain dialog
//   mode="create" · "edit" (details are shown in <TaskDrawer /> – decision D-01)
// Fields: Task title* · Contact* · Related conversation (optional, the picked
// contact's conversations) · Assign to · Due date* + Time · Note (optional)
//   Date: native date input, time: 30-minute steps (decision T-09)
// `focusDate` – "Change due date" opens Edit with the date focused (T-03).
// `contactId` – Create with this contact already picked (from Contacts).
// `onSave(values)` resolves with the task fields; the page closes the dialog.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import { useFormat } from '@/shared/hooks/useFormat'
import { formatPhone, fullName, findById } from '@/features/contacts/contacts.utils'
import { useTaskForm } from '../useTaskForm'
import { today } from '@/shared/utils/date'
import { TIME_SLOTS, fromDueAt, toDueAt } from '../tasks.utils'

const NONE = 'none'

function TaskFormModal({ mode, task, store, text, focusDate = false, contactId, onClose, onSave }) {
  const { t } = useTranslation()
  const { locale } = useFormat()
  const [saving, setSaving] = useState(false)
  // New tasks are due today by default
  const due = task ? fromDueAt(task.dueAt) : { date: today(), time: '10:00' }

  const form = useTaskForm({
    title: task?.title ?? '',
    contactId: task?.contactId ?? (findById(store.contacts, contactId) ? contactId : ''),
    conversationId: task?.conversationId ?? null,
    agentId: task?.agentId ?? null,
    date: due.date,
    time: due.time,
    note: task?.note ?? '',
  })
  const { values, shown, set, touch } = form
  const contact = findById(store.contacts, values.contactId)
  const platform = contact ? text.platformOf(contact) : null

  const save = async () => {
    form.submit()
    if (!form.valid || (mode === 'edit' && !form.dirty) || saving) return
    setSaving(true)
    try {
      await onSave({
        title: values.title.trim(),
        contactId: values.contactId,
        conversationId: values.conversationId,
        // Linked conversation → its platform, else "Created manually"
        source: values.conversationId && platform ? platform : 'manual',
        agentId: values.agentId,
        dueAt: toDueAt(values.date, values.time),
        note: values.note.trim(),
      })
    } catch {
      setSaving(false)
    }
  }

  const error = (field) => {
    const code = shown(field)
    return code ? t(`tasks.form.errors.${field}.${code}`) : undefined
  }
  const alert = (field) => (shown(field) ? <Icon name="exclamation" size={14} className="omni-task-form__alert" /> : null)
  const clock = (slot) => {
    const [hours, minutes] = slot.split(':').map(Number)
    return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, hours, minutes))
  }

  const footer = (
    <>
      <Button onClick={onClose}>{t('common.cancel')}</Button>
      <Button type="submit" variant="primary" disabled={(form.submitted && !form.valid) || (mode === 'edit' && !form.dirty)} loading={saving}>
        {t(`tasks.${mode}.submit`)}
      </Button>
    </>
  )

  return (
    <Modal
      size="lg"
      variant="plain"
      title={t(`tasks.${mode}.title`)}
      subtitle={t(`tasks.${mode}.subtitle`)}
      onClose={onClose}
      onSubmit={save}
      initialFocus={focusDate ? 'input[name="dueDate"]' : undefined}
      footer={footer}
    >
      <div className="omni-task-form">
        <FormField label={t('tasks.form.title')} required error={error('title')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              aria-invalid={Boolean(shown('title')) || undefined}
              dir="auto"
              value={values.title}
              onChange={(event) => set('title')(event.target.value)}
              onBlur={touch('title')}
              suffix={alert('title')}
            />
          )}
        </FormField>

        <FormField label={t('tasks.form.contact')} required error={error('contactId')}>
          {(id) => (
            <Select
              id={id}
              label={t('tasks.form.contact')}
              placeholder={t('tasks.form.contactPlaceholder')}
              value={values.contactId}
              onChange={(next) => {
                form.setContact(next)
                touch('contactId')()
              }}
              menuSize="lg"
              options={store.contacts.map((item) => ({
                value: item.id,
                label: [fullName(item), formatPhone(item.phone) || item.handle].filter(Boolean).join(' · '),
                prefix: <Avatar name={fullName(item)} size={22} color="navy" />,
              }))}
            />
          )}
        </FormField>

        <FormField label={t('tasks.form.conversation')} optional={t('tasks.form.optional')} hint={t('tasks.form.conversationHint')}>
          {(id) => (
            <Select
              id={id}
              label={t('tasks.form.conversation')}
              disabled={!contact}
              value={values.conversationId ?? NONE}
              onChange={(next) => set('conversationId')(next === NONE ? null : next)}
              menuSize="lg"
              options={[
                { value: NONE, label: t('tasks.form.noConversation') },
                ...(contact?.conversations ?? []).map((conversation) => ({
                  value: conversation.id,
                  label: `${t(`contacts.platforms.${platform}`)} · ${text.lastSeen(conversation.at)}`,
                  prefix: <PlatformMark platform={platform} variant="social" size={16} />,
                })),
              ]}
            />
          )}
        </FormField>

        <FormField label={t('tasks.form.agent')}>
          {(id) => (
            <Select
              id={id}
              label={t('tasks.form.agent')}
              value={values.agentId ?? NONE}
              onChange={(next) => set('agentId')(next === NONE ? null : next)}
              menuSize="lg"
              options={[
                { value: NONE, label: t('tasks.unassigned'), prefix: <span className="omni-contact-agent__placeholder" /> },
                ...store.agents.map((agent) => ({ value: agent.id, label: agent.name, prefix: <Avatar name={agent.name} size={22} /> })),
              ]}
            />
          )}
        </FormField>

        <div className="omni-task-form__row">
          <FormField label={t('tasks.form.date')} required error={error('date')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                name="dueDate"
                type="date"
                aria-describedby={describedBy}
                aria-invalid={Boolean(shown('date')) || undefined}
                  value={values.date}
                onChange={(event) => set('date')(event.target.value)}
                onBlur={touch('date')}
                suffix={alert('date')}
              />
            )}
          </FormField>
          <FormField label={t('tasks.form.time')}>
            {(id) => (
              <Select
                id={id}
                label={t('tasks.form.time')}
                  value={values.time}
                onChange={set('time')}
                menuSize="lg"
                options={TIME_SLOTS.map((slot) => ({ value: slot, label: clock(slot) }))}
              />
            )}
          </FormField>
        </div>

        <FormField label={t('tasks.form.note')} optional={t('tasks.form.optional')} hint={t('tasks.form.noteHint')}>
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
      </div>
    </Modal>
  )
}

export default TaskFormModal
