// =============================================================
// useDialog – shared behaviour of overlays (<Modal />, <Drawer />)
// -------------------------------------------------------------
//   const dialogRef = useRef(null)
//   const trapFocus = useDialog(dialogRef, { onClose, initialFocus, bodySelector })
//   <div ref={dialogRef} onKeyDown={trapFocus}>…</div>
// On open: focus goes inside (initialFocus selector → first field in
// `bodySelector` → first focusable), Esc closes, the page stops scrolling.
// On close: scroll + focus return to whatever opened it.
// Overlays stack (a modal opened from a drawer): Esc closes only the top one.
// =============================================================
import { useEffect, useRef } from 'react'

export const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

// Open overlays, newest last
const stack = []

export function useDialog(dialogRef, { onClose, initialFocus, bodySelector } = {}) {
  // Latest onClose without re-running the mount effect when the parent re-renders
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    const token = {}
    stack.push(token)
    const opener = document.activeElement
    const dialog = dialogRef.current
    const target =
      (initialFocus && dialog?.querySelector(initialFocus)) ||
      (bodySelector && dialog?.querySelector(`${bodySelector} :is(${FOCUSABLE})`)) ||
      dialog?.querySelector(FOCUSABLE)
    target?.focus()

    const handleKey = (event) => {
      if (event.key === 'Escape' && stack[stack.length - 1] === token) closeRef.current()
    }
    document.addEventListener('keydown', handleKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      stack.splice(stack.indexOf(token), 1)
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
      opener?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on open
  }, [])

  // Keep Tab inside the dialog
  return (event) => {
    if (event.key !== 'Tab') return
    const focusable = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}
