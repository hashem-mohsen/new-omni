// =============================================================
// Toasts – short confirmation messages in the bottom corner
//   const toast = useToast()
//   toast('Invite sent to mona.adel@gmail.com')            // success (green)
//   toast('Channel deleted', { tone: 'neutral' })
//   toast('Contact added', {                                // title + text + button
//     tone: 'dark',                                         // navy card, green ✓
//     description: 'Karim Adel was added and assigned to Amina Khalil.',
//     action: { label: 'View contact', onClick: () => … },
//   })
// <ToastProvider> (ToastProvider.jsx) wraps the app once (App.jsx).
// =============================================================
import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)

export function useToast() {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
