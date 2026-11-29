// =============================================================
// useContacts – state of the Contacts page
// -------------------------------------------------------------
// `initial` = what getContacts() loaded. The list is one page of the
// workspace, so tab / channel counts come from the API `summary` and follow
// local changes (add / delete / assign / labels):
//   count = summary value − matches in the loaded page + matches now
// Every action calls the API first and updates the page on success.
// =============================================================
import { useMemo, useState } from 'react'
import * as contactsApi from './contacts.api'
import { TABS, findById, matchesTab } from './contacts.utils'

const countBy = (list, test) => list.filter(test).length

export function useContacts(initial) {
  const { summary, agents, labels, channelAccounts } = initial
  const [contacts, setContacts] = useState(initial.contacts)

  const platformOf = (contact) => findById(channelAccounts, contact.channelAccountId)?.platform

  const counts = useMemo(() => {
    const base = { all: summary.total, vip: summary.vip, followup: summary.followup, unassigned: summary.unassigned }
    const tabs = Object.fromEntries(
      TABS.map((tab) => {
        const test = (contact) => matchesTab(contact, tab)
        return [tab, base[tab] - countBy(initial.contacts, test) + countBy(contacts, test)]
      }),
    )
    const platforms = Object.fromEntries(
      Object.entries(summary.platforms).map(([platform, total]) => {
        const test = (contact) => findById(channelAccounts, contact.channelAccountId)?.platform === platform
        return [platform, total - countBy(initial.contacts, test) + countBy(contacts, test)]
      }),
    )
    return { tabs, platforms }
  }, [contacts, initial.contacts, summary, channelAccounts])

  const patch = (id, changes) =>
    setContacts((list) => list.map((contact) => (contact.id === id ? { ...contact, ...changes } : contact)))

  const addContact = async (values) => {
    const created = await contactsApi.createContact(values)
    setContacts((list) => [created, ...list])
    return created
  }

  const updateContact = async (id, values) => {
    await contactsApi.updateContact(id, values)
    patch(id, values)
  }

  const removeContact = async (id) => {
    await contactsApi.deleteContact(id)
    setContacts((list) => list.filter((contact) => contact.id !== id))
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
