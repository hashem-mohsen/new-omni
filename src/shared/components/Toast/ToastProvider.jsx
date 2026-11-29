// =============================================================
// <ToastProvider /> – holds the toast queue and renders it (see toastStore.js)
// Each toast disappears after 4s (6s when it has an action button).
// role="status" → screen readers announce it.
// =============================================================
import { useCallback, useEffect, useState } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import { ToastContext } from './toastStore'
import './Toast.scss'

const DURATION = 4000
const ACTION_DURATION = 6000
const ICONS = { success: 'check', neutral: 'info', danger: 'alert-circle', dark: 'check' }

function ToastItem({ toast, onDone }) {
  const duration = toast.action ? ACTION_DURATION : DURATION

  useEffect(() => {
    const timer = setTimeout(() => onDone(toast.id), duration)
    return () => clearTimeout(timer)
  }, [toast.id, onDone, duration])

  const runAction = () => {
    onDone(toast.id)
    toast.action.onClick()
  }

  const rich = toast.description || toast.action

  return (
    <div className={`omni-toast omni-toast--${toast.tone} ${rich ? 'omni-toast--rich' : ''}`}>
      <span className="omni-toast__icon" aria-hidden="true">
        <Icon name={ICONS[toast.tone]} size={12} />
      </span>
      {rich ? (
        <span className="omni-toast__text">
          <strong className="omni-toast__title">{toast.message}</strong>
          {toast.description && <span className="omni-toast__description">{toast.description}</span>}
        </span>
      ) : (
        toast.message
      )}
      {toast.action && (
        <button type="button" className="omni-toast__action" onClick={runAction}>
          {toast.action.label}
        </button>
      )}
    </div>
  )
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, { tone = 'success', description, action } = {}) => {
    setToasts((list) => [...list, { id: crypto.randomUUID(), message, tone, description, action }])
  }, [])

  const remove = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="omni-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDone={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider
