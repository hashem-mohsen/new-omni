// =============================================================
// Settings helpers
//   SECTIONS            /settings/<section> (decision S-01)
//   roleAccessText(role, t) → the Access column text
//   roleAccess(role)    → { kind: 'everything' | 'exceptSubscription' | 'list', modules, more }
//                         computed from the permissions (S-11 / S-12)
//   labelNameError      required / duplicate (case-insensitive) / too long (S-08)
//   roleNameError       required / duplicate
//   validateWorkspace   name required · url = lowercase letters, digits, "-" (S-05)
//   sameValue           deep compare for "unsaved changes"
// =============================================================
import { MODULES } from './settings.mock'

export const SECTIONS = ['general', 'labels', 'roles', 'notifications', 'subscription']

export const LABEL_MAX = 30
const SHOWN_MODULES = 4

export function roleAccess(role) {
  const modules = MODULES.filter((id) => role.permissions[id] !== 'none')
  if (modules.length === MODULES.length) return { kind: role.subscription ? 'everything' : 'exceptSubscription' }
  return { kind: 'list', modules: modules.slice(0, SHOWN_MODULES), more: Math.max(0, modules.length - SHOWN_MODULES) }
}

// "Inbox, Agents, Contacts, Tasks +3" · "Everything" · "Everything except subscription"
export function roleAccessText(role, t) {
  const access = roleAccess(role)
  if (access.kind !== 'list') return t(`settings.roles.access.${access.kind}`)
  if (!access.modules.length) return t('settings.roles.access.none')
  const names = access.modules.map((id) => t(`settings.modules.${id}.title`)).join(t('settings.listSeparator'))
  return access.more ? t('settings.roles.access.more', { names, count: access.more }) : names
}

const normal = (value) => value.trim().toLowerCase()

export function labelNameError(name, labels, id) {
  if (!name.trim()) return 'required'
  if (name.trim().length > LABEL_MAX) return 'tooLong'
  if (labels.some((label) => label.id !== id && normal(label.name) === normal(name))) return 'duplicate'
  return null
}

export function roleNameError(name, roles, id) {
  if (!name.trim()) return 'required'
  if (roles.some((role) => role.id !== id && normal(role.name) === normal(name))) return 'duplicate'
  return null
}

const URL_PART = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function validateWorkspace(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'required'
  if (!values.url.trim()) errors.url = 'required'
  else if (!URL_PART.test(values.url.trim())) errors.url = 'url'
  return errors
}

export const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export const LOGO_TYPES = ['image/png', 'image/jpeg']
export const LOGO_MAX_BYTES = 2 * 1024 * 1024
