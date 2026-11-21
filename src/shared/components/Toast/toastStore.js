// =============================================================
// Toasts – short confirmation messages in the bottom corner
//   const toast = useToast()
//   toast('Invite sent to mona.adel@gmail.com')            // success (green)
//   toast('Channel deleted', { tone: 'neutral' })
// <ToastProvider> (ToastProvider.jsx) wraps the app once (App.jsx).
// =============================================================
import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

export function useToast() {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
