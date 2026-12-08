// =============================================================
// useContacts – state of the Contacts page
// -------------------------------------------------------------
// `initial` = what getContacts() loaded for the current filters / page, plus
// the channel accounts. Tab / channel counts are the API's (`counts`).
// A new page (filters / page change) replaces the rows; actions (still mock
// until phase C-2) call the API first and update the loaded rows on success.
// =============================================================
import { useState } from 'react'
import * as contactsApi from './contacts.api'

export function useContacts(initial, { onListChange }) {
  const { counts, agents, labels, channelAccounts } = initial
  const [contacts, setContacts] = useState(initial.contacts)

  // A newly loaded page replaces the rows (state from props, React docs pattern)
  const [loaded, setLoaded] = useState(initial.contacts)
  if (loaded !== initial.contacts) {
    setLoaded(initial.contacts)
    setContacts(initial.contacts)
  }

  const platformOf = (contact) => contact.platform

  const patch = (id, changes) =>
    setContacts((list) => list.map((contact) => (contact.id === id ? { ...contact, ...changes } : contact)))

  // Add / delete change the server's list (order, counts, pages) – it reloads
  const addContact = async (values) => {
    const created = await contactsApi.createContact(values)
    onListChange()
    return created
  }

  const updateContact = async (id, values) => {
    await contactsApi.updateContact(id, values)
    onListChange()
  }

  const removeContact = async (id) => {
    await contactsApi.deleteContact(id)
    onListChange()
  }

  const assignAgent = async (id, agentId) => {
    await contactsApi.assignAgent(id, agentId)
    patch(id, { agentId })
  }

  const addNote = async (id, note) => {
    const created = await contactsApi.addNote(id, note)
    setContacts((list) =>
      list.map((contact) => (contact.id === id ? { ...contact, notes: [created, ...contact.notes] } : contact)),
    )
  }

  return {
    contacts,
    counts,
    agents,
    labels,
    channelAccounts,
    platformOf,
    addContact,
    updateContact,
    removeContact,
    assignAgent,
    addNote,
  }
}
