// =============================================================
// useTaskForm – values + validation of the Create / Edit task form
//   const form = useTaskForm(initialValues)
// Validation (Figma "Create task (validation error)", decision T-10):
//   title required · contact required · due date required and not before
//   today – the "past" rule only applies when the date was changed, so an
//   overdue task can still be edited.
// Errors show once a field was left, or all at once on the first submit
// attempt; the submit button is only disabled after that attempt (so it
// never looks stuck without saying why).
// =============================================================
import { useState } from 'react'
import { today } from '@/shared/utils/date'

export function useTaskForm(initial) {
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const errors = {
    title: !values.title.trim() ? 'required' : null,
    contactId: !values.contactId ? 'required' : null,
    date: !values.date ? 'required' : values.date !== initial.date && values.date < today() ? 'past' : null,
  }
  const valid = Object.values(errors).every((error) => !error)
  const dirty = JSON.stringify(values) !== JSON.stringify(initial)

  return {
    values,
    valid,
    dirty,
    submitted,
    shown: (field) => (touched[field] || submitted) && errors[field],
    set: (field) => (value) => setValues((current) => ({ ...current, [field]: value })),
    // Picking another contact clears the conversation (decision T-11)
    setContact: (contactId) => setValues((current) => ({ ...current, contactId, conversationId: null })),
    touch: (field) => () => setTouched((current) => ({ ...current, [field]: true })),
    submit: () => setSubmitted(true),
  }
}
