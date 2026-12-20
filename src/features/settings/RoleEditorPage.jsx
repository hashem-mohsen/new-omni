// =============================================================
// <RoleEditorPage /> – Figma "Settings — Roles & permissions · Edit role"
//   /settings/roles/:id   edit (Owner: read only – S-13)
//   /settings/roles/new   create, from "Create role" (S-15: saved only on "Save role")
//   <TopBar /> Dashboard / Settings / Roles & permissions / Edit role
//     "Edit role · Supervisor" · Cancel · Save role
//   card: Role name · Description · Permissions table
//     Module (+ text) · No access · View · Manage (radio 18px – S-18)
//   custom roles: "Delete role" (S-14) → <DeleteRoleDialog />
// Save → toast "Supervisor role saved · 3 members get the new permissions…"
// and back to the roles table (S-16). Leaving with changes (Cancel, sidebar,
// browser back…) asks first (useUnsavedChanges).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog/ConfirmDialog'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import DeleteRoleDialog from './components/DeleteRoleDialog'
import PermissionsTable from './components/PermissionsTable'
import { getRoles, saveRole } from './settings.api'
import { roleNameError, sameValue } from './settings.utils'
import './Settings.scss'

function RoleEditor({ role, roles, isNew }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const readOnly = Boolean(role.locked)
  const initial = { name: role.name, description: role.description, permissions: role.permissions }
  const [values, setValues] = useState(initial)
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const dirty = isNew || !sameValue(values, initial)
  const errorCode = roleNameError(values.name, roles, role.id)
  const shownError = errorCode && (errorCode === 'duplicate' || attempted) ? errorCode : null
  const guard = useUnsavedChanges(dirty && !readOnly && !saving)
  const back = () => navigate('/settings/roles')
  const cancel = back

  const save = async () => {
    setAttempted(true)
    if (errorCode) return
    setSaving(true)
    try {
      const saved = await saveRole({ ...role, id: isNew ? undefined : role.id, ...values, name: values.name.trim(), description: values.description.trim() })
      toast(t('settings.toast.roleSaved', { name: saved.name }), { tone: 'dark', description: t('settings.toast.roleSavedText', { count: saved.members }) })
      guard.allow(back)
    } finally {
      setSaving(false)
    }
  }

  const deleted = (item) => {
    toast(t('settings.toast.roleDeleted', { name: item.name }), { tone: 'neutral' })
    guard.allow(back)
  }

  const crumb = t(isNew ? 'settings.roles.createCrumb' : readOnly ? 'settings.roles.viewCrumb' : 'settings.roles.editCrumb')
  const title = isNew ? t('settings.roles.newTitle', { name: values.name }) : t(readOnly ? 'settings.roles.viewTitle' : 'settings.roles.editTitle', { name: role.name })

  return (
    <div className="omni-settings">
      <TopBar
        breadcrumb={[{ label: t('settings.title'), to: '/settings/general' }, { label: t('settings.sections.roles'), to: '/settings/roles' }, { label: crumb }]}
        title={title}
        subtitle={t(readOnly ? 'settings.roles.viewSubtitle' : 'settings.roles.editSubtitle')}
        actions={
          readOnly ? (
            <Button size="lg" className="omni-settings__btn" onClick={back}>
              {t('settings.roles.back')}
            </Button>
          ) : (
            <>
              <Button size="lg" className="omni-settings__btn" onClick={cancel}>
                {t('common.cancel')}
              </Button>
              <Button variant="primary" size="lg" loading={saving} disabled={errorCode === 'duplicate'} onClick={save}>
                {t('settings.roles.save')}
              </Button>
            </>
          )
        }
      />

      <section className="omni-settings__card omni-settings__card--editor">
        <div className="omni-settings__grid">
          <FormField label={t('settings.roles.name')} required={!readOnly} error={shownError ? t(`settings.errors.${shownError === 'duplicate' ? 'roleDuplicate' : shownError}`, { name: values.name.trim() }) : undefined}>
            {(id, describedBy) => (
              <TextInput id={id} aria-describedby={describedBy} dir="auto" value={values.name} readOnly={readOnly} onChange={(event) => setValues({ ...values, name: event.target.value })} />
            )}
          </FormField>
          <FormField label={t('settings.roles.description')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                dir="auto"
                value={values.description}
                readOnly={readOnly}
                onChange={(event) => setValues({ ...values, description: event.target.value })}
              />
            )}
          </FormField>
        </div>

        <div className="omni-settings__permissions">
          <header className="omni-settings__heading">
            <h2>{t('settings.roles.permissions')}</h2>
            <p>{t('settings.roles.permissionsText')}</p>
          </header>
          <PermissionsTable value={values.permissions} readOnly={readOnly} onChange={(permissions) => setValues({ ...values, permissions })} />
        </div>

        {!isNew && role.type === 'custom' && (
          <div>
            <Button variant="link" className="omni-settings-dialog__delete" onClick={() => setDeleting(true)}>
              {t('settings.roles.delete')}
            </Button>
          </div>
        )}
      </section>

      {guard.blocked && (
        <ConfirmDialog
          tone="warning"
          title={t('settings.leave.title')}
          description={t('settings.leave.text')}
          confirmLabel={t('settings.leave.confirm')}
          onConfirm={guard.leave}
          onClose={guard.stay}
        />
      )}
      {deleting && <DeleteRoleDialog role={role} roles={roles} onDeleted={deleted} onClose={() => setDeleting(false)} />}
    </div>
  )
}

function RoleEditorPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { state } = useLocation()
  const { data: roles, error, reload } = useApiData(getRoles)
  const isNew = id === 'new'

  if (isNew && !state?.name) return <Navigate to="/settings/roles" replace />

  if (!roles) {
    return (
      <div className="omni-settings">
        <section className="omni-settings__card">
          <EmptyState icon={error ? 'alert-triangle' : 'settings'} title={t(error ? 'settings.loadError' : 'settings.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('settings.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      </div>
    )
  }

  const source = isNew ? roles.find((role) => role.id === state.copyFrom) : roles.find((role) => role.id === id)
  if (!source) return <Navigate to="/settings/roles" replace />

  const role = isNew
    ? { id: undefined, name: state.name, description: state.description, permissions: source.permissions, type: 'custom', members: 0 }
    : source

  return <RoleEditor key={id} role={role} roles={roles} isNew={isNew} />
}

export default RoleEditorPage
