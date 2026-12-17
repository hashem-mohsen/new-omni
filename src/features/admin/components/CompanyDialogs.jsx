// =============================================================
// Company dialogs (Figma "Companies · List — Log in as company" / "— Delete company")
//   <LoginAsCompanyDialog company={…} onClose={…} />
//       auto_login → the company's token is stored as the WORKSPACE session
//       (it replaces a user signed in on this browser) and /dashboard opens
//       in a new tab. The admin session is not touched.
//   <DeleteCompanyDialog company={…} onDeleted={…} onClose={…} />
//       "Delete company" works once the company name is typed exactly.
// Both are the shared <Modal /> (plain, sm).
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Modal from '@/shared/components/Modal/Modal'
import { FieldError, FieldLabel, TextInput } from '@/shared/components/FormField/FormField'
import { setAuthToken } from '@/shared/session/authToken'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { HOME_ROUTE } from '@/features/auth/auth.routes'
import { deleteCompany, loginAsCompany } from '../admin.api'

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

export function LoginAsCompanyDialog({ company, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const logIn = async () => {
    // Open the tab during the click (pop-up blockers), point it at the
    // dashboard once the token is stored
    const tab = window.open('', '_blank')
    setBusy(true)
    setError(null)
    try {
      setAuthToken(await loginAsCompany({ uid: company.uid }))
      const url = new URL(HOME_ROUTE, window.location.origin).href
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else {
        window.open(url, '_blank', 'noopener')
      }
      onClose()
    } catch (problem) {
      tab?.close()
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="log-in"
      title={t('admin.companies.login.title', { name: company.name })}
      onClose={onClose}
      className="omni-admin-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" iconEnd="external-link" loading={busy} onClick={logIn}>
            {t('admin.companies.login.confirm')}
          </Button>
        </>
      }
    >
      <p className="omni-admin-dialog__text">{t('admin.companies.login.text')}</p>
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export function DeleteCompanyDialog({ company, onDeleted, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const inputId = useId()
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const matches = typed.trim() === company.name

  const remove = async () => {
    if (!matches) return
    setBusy(true)
    setError(null)
    try {
      await deleteCompany({ id: company.id })
      onDeleted(company)
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.companies.delete.title', { name: company.name })}
      subtitle={t('admin.companies.delete.text')}
      onClose={onClose}
      onSubmit={remove}
      className="omni-admin-dialog omni-admin-dialog--danger"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="destructive" loading={busy} disabled={!matches}>
            {t('admin.companies.delete.confirm')}
          </Button>
        </>
      }
    >
      <div className="omni-field">
        <FieldLabel as="label" htmlFor={inputId}>
          {t('admin.companies.delete.typeName')}
        </FieldLabel>
        <TextInput id={inputId} placeholder={company.name} value={typed} autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
