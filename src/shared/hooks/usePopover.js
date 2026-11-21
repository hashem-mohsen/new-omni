// =============================================================
// usePopover – open/close state for a trigger + floating panel
// -------------------------------------------------------------
//   const { open, setOpen, toggle, close, rootRef, triggerRef } = usePopover()
//   <div ref={rootRef}>
//     <button ref={triggerRef} onClick={toggle} aria-expanded={open}>…</button>
//     {open && <div>…</div>}
//   </div>
// Closes on a click outside rootRef or on Esc (focus goes back to the
// trigger). Esc is stopped here, so a surrounding modal stays open.
// `focusSelector`: element inside the panel to focus when it opens.
// Used by <Select /> and <Menu />.
// =============================================================
import { useCallback, useEffect, useRef, useState } from 'react'

export function usePopover({ focusSelector } = {}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)

  const close = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }, [])

  const toggle = useCallback(() => setOpen((value) => !value), [])

  useEffect(() => {
    if (!open) return undefined
    const root = rootRef.current

    const handlePointer = (event) => {
      if (!root?.contains(event.target)) setOpen(false)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        close()
      }
    }
    document.addEventListener('pointerdown', handlePointer)
    root?.addEventListener('keydown', handleKey)
    if (focusSelector) root?.querySelector(focusSelector)?.focus()

    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      root?.removeEventListener('keydown', handleKey)
    }
  }, [open, close, focusSelector])

  return { open, setOpen, toggle, close, rootRef, triggerRef }
}

// ↑ / ↓ (and Home / End) move focus between `selector` items inside a list
export function handleListKeys(event, selector) {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return
  event.preventDefault()
  const items = [...event.currentTarget.querySelectorAll(selector)]
  const index = items.indexOf(document.activeElement)
  const next = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    Home: 0,
    End: items.length - 1,
  }[event.key]
  items[(next + items.length) % items.length]?.focus()
}
