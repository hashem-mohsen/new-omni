// =============================================================
// Task dialog (Figma "Create task" / "Edit task") – 520 wide, plain dialog
//   mode="create" · "edit" (details are shown in <TaskDrawer /> – decision D-01)
// Fields: Task title* · Contact* · Assign to · Due date* + Time · Note (optional)
//   The task is linked to the contact's conversation (chat_id) – one per contact,
//   so there is no conversation field (decision GAP-TK06).
//   `store.contacts` – the contacts to pick from (Contacts' shape); when editing,
//   the task's own contact is added if it isn't among them.
//   Date: native date input, time: 30-minute steps (decision T-09)
// `focusDate` – "Change due date" opens Edit with the date focused (T-03).
// `contactId` – Create with this contact already picked (from Contacts).
// `onSave(values)` gets { title, contact: { name, mobile, chatId, origin, lastAt },
// agentId, dueAt, note } and resolves when saved; the page closes the dialog.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import { useFormat } from '@/shared/hooks/useFormat'
import { formatPhone, fullName, findById } from '@/features/contacts/contacts.utils'
import { useTaskForm } from '../useTaskForm'
import { today } from '@/shared/utils/date'
import { TIME_SLOTS, fromDueAt, toDueAt } from '../tasks.utils'

const NONE = 'none'
// The edited task's own contact (it may not be in `store.contacts`)
const TASK_CONTACT = 'task-contact'

// A task's contact as a picker entry (Contacts' shape)
const fromTaskContact = (contact) => ({
  id: TASK_CONTACT,
  firstName: contact.name,
  lastName: '',
  phone: contact.phone,
  handle: null,
  mobile: contact.mobile,
  chatId: contact.chatId,
  origin: contact.origin,
  platform: contact.platform,
})

// The picked contact as the API wants it on a task
const toTaskContact = (contact) => ({
  name: fullName(contact),
  mobile: contact.mobile ?? (contact.phone ?? '').replace(/\D/g, ''),
  chatId: contact.chatId ?? null,
  origin: contact.origin ?? contact.channelAccountId?.split(':')[0] ?? null,
  lastAt: contact.lastInteractionAt ?? null,
})

function TaskFormModal({ mode, task, store, focusDate = false, contactId, onClose, onSave }) {
  const { t } = useTranslation()
  const { locale } = useFormat()
  const [saving, setSaving] = useState(false)
  // New tasks are due today by default
  const due = task ? fromDueAt(task.dueAt) : { date: today(), time: '10:00' }

  const contacts = task ? [fromTaskContact(task.contact), ...store.contacts] : store.contacts
  const form = useTaskForm({
    title: task?.title ?? '',
    contactId: task ? TASK_CONTACT : findById(contacts, contactId) ? contactId : '',
    agentId: task?.agentId ?? null,
    date: due.date,
    time: due.time,
    note: task?.note ?? '',
  })
  const { values, shown, set, touch } = form
  const contact = findById(contacts, values.contactId)

  const save = async () => {
    form.submit()
    if (!form.valid || (mode === 'edit' && !form.dirty) || saving) return
    setSaving(true)
    try {
      await onSave({
        title: values.title.trim(),
        contact: toTaskContact(contact),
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
              options={contacts.map((item) => ({
                value: item.id,
                label: [fullName(item), formatPhone(item.phone) || item.handle].filter(Boolean).join(' · '),
                prefix: <Avatar name={fullName(item)} size={22} color="navy" />,
              }))}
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
