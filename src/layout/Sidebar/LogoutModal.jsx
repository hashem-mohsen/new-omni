// =============================================================
// L2 · "Log out of OMNI?" confirmation
// There is no logout API: the token is removed from this browser and the
// user lands on the email screen with the "You've been logged out" notice (L3).
// `text` / `onConfirm` replace the message and the action (admin panel log out).
// =============================================================
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button/Button'
import Modal from '@/shared/components/Modal/Modal'
import { useSession } from '@/shared/session/sessionStore'
import { AUTH_ROUTES } from '@/features/auth/auth.routes'

function LogoutModal({ workspace, text, onConfirm, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signOut } = useSession()

  const logOut = () => {
    // Commit the sign-out first (<RequireAuth> redirects to the email screen),
    // then replace that entry with one that carries the notice flag.
    flushSync(signOut)
    navigate(AUTH_ROUTES.entry, { replace: true, state: { loggedOut: true } })
  }

  return (
    <Modal
      size="sm"
      icon="log-out"
      title={t('sidebar.logout.title')}
      onClose={onClose}
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" icon="log-out" onClick={onConfirm ?? logOut}>
            {t('sidebar.logout.confirm')}
          </Button>
        </>
      }
    >
      <p className="omni-sidebar__logout-text">
        {text ??
          (workspace?.name
            ? t('sidebar.logout.text', { workspace: workspace.name })
            : t('sidebar.logout.textNoWorkspace'))}
      </p>
    </Modal>
  )
}

export default LogoutModal
