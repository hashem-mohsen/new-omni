// =============================================================
// <ToastProvider /> – holds the toast queue and renders it (see toastStore.js)
// Each toast disappears after 4s. role="status" → screen readers announce it.
// =============================================================
import { useCallback, useEffect, useState } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import { ToastContext } from './toastStore'
import './Toast.scss'

const DURATION = 4000
const ICONS = { success: 'check', neutral: 'info', danger: 'alert-circle' }

function ToastItem({ toast, onDone }) {
  useEffect(() => {
    const timer = setTimeout(() => onDone(toast.id), DURATION)
    return () => clearTimeout(timer)
  }, [toast.id, onDone])

  return (
    <div className={`omni-toast omni-toast--${toast.tone}`}>
      <span className="omni-toast__icon" aria-hidden="true">
        <Icon name={ICONS[toast.tone]} size={12} />
      </span>
      {toast.message}
    </div>
  )
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, { tone = 'success' } = {}) => {
    setToasts((list) => [...list, { id: crypto.randomUUID(), message, tone }])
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
